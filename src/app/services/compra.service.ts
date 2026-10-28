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

    // Devuelve el id de la compra creada
    private async crear(entradas: EntradaCreacion[],productos: DetalleCompraCandyCreacion[]):Promise<string>{

        if(entradas.length === 0){
            throw new Error("No se puede crear una compra sin entradas");
        }

        const compra:CompraCreacion = {
            id_cliente: await this.authService.getIdUsuarioActual(),
            codigo: crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
        }

        const {data,error} = await this.table.insert(compra).select("id").single();

        if(error){
            throw new Error(error.message);
        }

        await this.entradaService.crearEntradas(entradas, data.id);
        if(productos.length > 0){
            await this.detalleCompraCandyService.crear(productos,data.id);
        }

        return data.id;
    }

    public async getMisEntradas():Promise<EntradaCreacion[]>{
        
        const idEstadia = getIdEstadia();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }
        const butacas = await this.funcionButacaService.getButacasPorEstadia(idEstadia);

        return butacas.map(b => ({
            id_butaca: b.id_butaca,
            id_funcion: b.id_funcion,
            monto_abonado: b.funcion.formato.precio,
            puntos_abonados: 0
        }));
    }

    // Arma la compra con lo reservado en la estadia y lo que hay en el carrito, y la crea. Devuelve el id de la compra
    public async confirmarCompra(carrito: ProductoCarritoModel[]):Promise<string>{
        
        const idEstadia = getIdEstadia();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }

        const estadia = await this.estadiaCompraService.getEstadiaPorId(idEstadia);
        if(!estadia || new Date(estadia.vigencia) <= new Date()){
            throw new EstadiaVencidaError();
        }

        const entradas = await this.getMisEntradas();

        // Los precios salen de la base, no del carrito
        const productosDisponibles = await this.productoCandyService.getAllDisponibles();
        const productos: DetalleCompraCandyCreacion[] = carrito.map(item => {
            const producto = productosDisponibles.find(p => p.id === item.idProducto);
            if(!producto){
                throw new Error("Un producto del carrito ya no esta disponible");
            }
            return {
                id_producto_candy: producto.id,
                cantidad: item.cantidad,
                precio_unitario: producto.precio,
                puntos_abonados: 0
            };
        });

        const idCompra = await this.crear(entradas, productos);
        limpiarCarrito();
        await this.estadiaCompraService.eliminarMiEstadia();

        return idCompra;
    }

    // La butaca y la funcion se traen a traves de funcion_butacas
    private readonly selectVisualizacion = `*,
            entradas(*, funcion_butaca:funcion_butacas(butaca:butacas(*), funcion:funciones(*, ...salas(numero), pelicula:peliculas(*)))),
            detalle_compras_candy(*, producto:productos_candy(*))`;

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

    public async getCompraPorCodigo(codigo: string):Promise<CompraVisualizacion|null>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("codigo", codigo).maybeSingle<CompraVisualizacion>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    // Solo se valida si sigue abonada, una compra validada/cancelada/expirada no se pisa
    public async validarCompra(id: string):Promise<void>{

        const {error} = await this.table.update({estado_compra: EstadoCompraEnum.VALIDADA}).eq("id", id)
            .eq("estado_compra", EstadoCompraEnum.ABONADA);

        if(error){
            throw new Error(error.message);
        }
    }

}
