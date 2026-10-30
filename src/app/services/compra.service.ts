import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { CompraCreacion, CompraVisualizacion } from '../models/compra.model';
import { AuthService } from './supabase/auth.service';
import { EntradaCreacion } from '../models/entrada.model';
import { DetalleCompraCandyCreacion } from '../models/detalle-compra-candy.model';
import { DetallesCompraCandyService } from './detalles-compra-candy.service';
import { EntradaService } from './entrada.service';
import { EstadiaCompraService } from './estadia-compra.service';
import { FuncionButacaService } from './funcion-butaca.service';
import { ProductoCandyService } from './producto-candy.service';
import { ProductoCarritoModel } from '../models/producto-carrito.model';
import { EstadiaVencidaError } from '../erroresPropios/EstadiaVencida';
import { IdNoExiste } from '../erroresPropios/IdNoExiste';
import { limpiarCarrito } from '../utils/storage-carrito';
import { getIdEstadia } from '../utils/storage-estadia';
import { EstadoCompraEnum } from '../enums/estado-compra.enum';
import { FuncionButacaConPrecio } from '../models/funcion-butaca.model';
import { canjeCandyCreacion } from '../models/canje-candy.model';
import { CanjeCandyService } from './canje-candy.service';
import { ClienteService } from './cliente.service';
import { CuponesDeClientesServices } from './cupones-de-clientes.services';
import { TipoCuponesEnum } from '../enums/tipo-cupones.enum';
import { TipoButacaService } from './tipo-butaca.service';
import { TipoButacaEnum } from '../enums/tipo-butaca.enum';

@Service()
export class CompraService {

    private readonly tableName = "compras"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly authService = inject(AuthService);
    private readonly detalleCompraCandyService = inject(DetallesCompraCandyService);
    private readonly entradaService = inject(EntradaService);
    private readonly estadiaCompraService = inject(EstadiaCompraService);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly productoCandyService = inject(ProductoCandyService);
    private readonly canjeCandyService = inject(CanjeCandyService);
    private readonly clienteService = inject(ClienteService);
    private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);
    private readonly tipoButacaService = inject(TipoButacaService);
    // La butaca y la funcion se traen a traves de funcion_butacas
    private readonly selectVisualizacion = `*,
            entradas(*, funcion_butaca:funcion_butacas(butaca:butacas(*), funcion:funciones(*, ...salas(numero), pelicula:peliculas(*)))),
            detalle_compras_candy(*, producto:productos_candy(*)),
            canjes_candy(*, producto:productos_candy(*))`;
    // Devuelve el id de la compra creada
    private async crear(entradas: EntradaCreacion[],productos: DetalleCompraCandyCreacion[], canjes: canjeCandyCreacion[], tipoCupon: TipoCuponesEnum|null, descuento: number):Promise<string>{

        if(entradas.length === 0){
            throw new Error("No se puede crear una compra sin entradas");
        }

        const compra:CompraCreacion = {
            id_cliente: await this.authService.getIdUsuarioActual(),
            codigo: crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
            tipo_cupon: tipoCupon,
            descuento,
        }

        const {data,error} = await this.table.insert(compra).select("id").single();

        if(error){
            throw new Error(error.message);
        }

        await this.entradaService.crearEntradas(entradas, data.id);
        if(productos.length > 0){
            await this.detalleCompraCandyService.crear(productos,data.id);
        }
        if(canjes.length > 0){
            await this.canjeCandyService.crear(canjes,data.id);
        }

        return data.id;
    }

    // Las primeras cantidadCanje butacas se pagan con los puntos del formato, el resto con plata.
    // A las VIP canjeadas igual se les cobra el recargo en plata
    public async getMisEntradas(cantidadCanje: number):Promise<EntradaCreacion[]>{

        const butacas = await this.funcionButacaService.getButacasPorMiEstadia();
        const recargoVip = await this.tipoButacaService.getRecargoVIP();

        return butacas.map((b, i) => {
            const esCanje = i < cantidadCanje;
            const recargo = b.butaca.tipo === TipoButacaEnum.VIP ? recargoVip : 0;
            return {
                id_butaca: b.id_butaca,
                id_funcion: b.id_funcion,
                monto_abonado: (esCanje ? 0 : b.funcion.formato.precio) + recargo,
                puntos_abonados: esCanje ? b.funcion.formato.puntos : 0
            };
        });
    }

    // El porcentaje sale de la base y solo se descuenta de lo pagado con plata, no de los canjes
    private async calcularDescuento(idCliente: string|null, tipoCupon: TipoCuponesEnum|null, entradas: EntradaCreacion[], productos: DetalleCompraCandyCreacion[]):Promise<number>{

        if(!tipoCupon){
            return 0;
        }
        if(!idCliente){
            throw new Error("Un usuario anonimo no puede usar cupones");
        }

        const cupon = (await this.cuponesDeClientesService.getCuponesPorCliente(idCliente))
            .find(c => c.tipo_cupon === tipoCupon && c.cantidad > 0);
        if(!cupon){
            throw new Error("El cliente no tiene ese cupon disponible");
        }

        const totalEfectivo = entradas.reduce((total, e) => total + e.monto_abonado, 0)
            + productos.reduce((total, p) => total + p.precio_unitario * p.cantidad, 0);
        return Math.round(totalEfectivo * cupon.cupon.descuento / 100);
    }

    // Arma la compra con lo reservado en la estadia y lo que hay en el carrito, y la crea. Devuelve el id de la compra
    public async confirmarCompra(carrito: ProductoCarritoModel[], cantidadEntradasCanje: number, tipoCupon: TipoCuponesEnum|null):Promise<string>{
        
        const idEstadia = getIdEstadia();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }

        const estadia = await this.estadiaCompraService.getEstadiaPorId(idEstadia);
        if(!estadia || new Date(estadia.vigencia) <= new Date()){
            throw new EstadiaVencidaError();
        }

        const entradas = await this.getMisEntradas(cantidadEntradasCanje);

        // Los precios y los puntos salen de la base, no del carrito
        // Lo pagado con plata va a detalle_compras_candy y lo canjeado a canjes_candy
        const productosDisponibles = await this.productoCandyService.getAllDisponibles();
        const productos: DetalleCompraCandyCreacion[] = [];
        const canjes: canjeCandyCreacion[] = [];
        for(const item of carrito){
            const producto = productosDisponibles.find(p => p.id === item.idProducto);
            if(!producto){
                throw new Error("Un producto del carrito ya no esta disponible");
            }
            if(item.cantidad - item.cantidadCanje > 0){
                productos.push({id_producto_candy: producto.id, cantidad: item.cantidad - item.cantidadCanje, precio_unitario: producto.precio});
            }
            if(item.cantidadCanje > 0){
                canjes.push({id_producto: producto.id, cantidad: item.cantidadCanje, valor_punto_unitario: producto.puntos});
            }
        }

        // Se vuelve a verificar con los puntos de la base que le alcancen
        const puntosUsados = entradas.reduce((total, e) => total + e.puntos_abonados, 0)
            + canjes.reduce((total, c) => total + c.valor_punto_unitario * c.cantidad, 0);
        const idCliente = await this.authService.getIdUsuarioActual();
        if(puntosUsados > 0){
            if(!idCliente || (await this.clienteService.getClientePorID(idCliente)).puntos < puntosUsados){
                throw new Error("No tiene puntos suficientes para los canjes");
            }
        }

        const descuento = await this.calcularDescuento(idCliente, tipoCupon, entradas, productos);

        const idCompra = await this.crear(entradas, productos, canjes, tipoCupon, descuento);
        if(puntosUsados > 0){
            await this.clienteService.updatePuntos(idCliente!, -puntosUsados);
        }
        // El de primera compra se consume aunque haya elegido otro o ninguno
        if(idCliente){
            await this.cuponesDeClientesService.aplicarCupon(idCliente, tipoCupon);
        }
        limpiarCarrito();
        await this.estadiaCompraService.eliminarMiEstadia();

        return idCompra;
    }


    public async getCompraPorId(id: string):Promise<CompraVisualizacion>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("id", id).maybeSingle<CompraVisualizacion>();
        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new IdNoExiste("No existe una compra con ese id");
        }

        return data;
    }

    public async getComprasPorCliente(idCliente: string): Promise<CompraVisualizacion[]> {
    
        const { data, error } = await this.table.select(this.selectVisualizacion).eq("id_cliente", idCliente).order("created_at", { ascending: false });
        
        if(error){
            throw new Error(error.message);
        }
        return data;
    }

    // Una compra debe tener siempre una entrada.
    public async getCompraPorClientePorEstado(idCliente:string, estado: EstadoCompraEnum):Promise<CompraVisualizacion[]>{

        const {data, error} = await this.table.select(this.selectVisualizacion).eq("id_cliente",idCliente).eq("estado_compra",estado).order("created_at", { ascending: false });

        if(error){
            throw new Error(error.message);
        }

        return data;
    }


    public async getCompraPorEstado(estado:EstadoCompraEnum):Promise<CompraVisualizacion[]>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("estado_compra",estado);
        
        if(error){
            throw new Error(error.message);
        }

        return data;

    }


    public async getCompraPorEstadoEntreFechas(estado:EstadoCompraEnum, desde:Date, hasta:Date):Promise<CompraVisualizacion[]>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("estado_compra",estado)
            .gte("created_at", desde.toISOString())
            .lte("created_at", hasta.toISOString());;

        if(error){
            throw new Error(error.message);
        }

        return data;

    }



    public async getCompraPorCodigo(codigo: string):Promise<CompraVisualizacion|null>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("codigo", codigo).maybeSingle<CompraVisualizacion>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    
    public async validarCompra(id: string):Promise<void>{

        const {error} = await this.table.update({estado_compra: EstadoCompraEnum.VALIDADA}).eq("id", id)
            .eq("estado_compra", EstadoCompraEnum.ABONADA); // Solo se valida si sigue abonada, una compra validada/cancelada/expirada no se pisa

        if(error){
            throw new Error(error.message);
        }
    }
}
