import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { CompraCreacion, CompraVisualizacion } from '../models/compra.model';
import { AuthService } from './supabase/auth.service';
import { RegistroCompraCreacion } from '../models/registro-compra-butaca.model';
import { DetalleCompraCandyCreacion } from '../models/detalle-compra-candy.model';
import { DetallesCompraCandyService } from './detalles-compra-candy.service';
import { RegistroCompraButacaService } from './registro-compra-butaca.service';
import { EstadiaCompraService } from './estadia-compra.service';
import { FuncionButacaService } from './funcion-butaca.service';
import { FuncionService } from './funcion.service';
import { FormatoService } from './formato.service';
import { ProductoCandyService } from './producto-candy.service';
import { ProductoCarritoModel } from '../models/producto-carrito.model';
import { EstadiaVencidaError } from '../erroresPropios/EstadiaVencida';
import { IdNoExiste } from '../erroresPropios/IdNoExiste';
import { eliminarIdEstadia } from '../utils/storage-estadia';
import { eliminarCarrito } from '../utils/storage-carrito';

@Service()
export class CompraService {

    private readonly tableName = "compras"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly authService = inject(AuthService);
    private readonly detalleCompraCandyService = inject(DetallesCompraCandyService);
    private readonly registroCompraButacasService = inject(RegistroCompraButacaService);
    private readonly estadiaCompraService = inject(EstadiaCompraService);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly funcionService = inject(FuncionService);
    private readonly formatoService = inject(FormatoService);
    private readonly productoCandyService = inject(ProductoCandyService);

    // Devuelve el id de la compra creada
    public async crear(entradas: RegistroCompraCreacion[],productos: DetalleCompraCandyCreacion[]):Promise<string>{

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

        await this.registroCompraButacasService.crearRegistros(entradas, data.id);
        if(productos.length > 0){
            await this.detalleCompraCandyService.crear(productos,data.id);
        }

        return data.id;
    }

    // Una entrada por cada butaca reservada en la estadia, con el precio del formato de la funcion (traido de la base)
    public async armarEntradas(idEstadia: string):Promise<RegistroCompraCreacion[]>{

        const butacas = await this.funcionButacaService.getButacasDeEstadia(idEstadia);
        if(butacas.length === 0){
            return [];
        }

        // Todas las butacas de una estadia son de la misma funcion
        const funcion = await this.funcionService.getFuncionPorID(butacas[0].id_funcion);
        const formato = await this.formatoService.getDatosFormato(funcion.formato);

        return butacas.map(b => ({
            id_butaca: b.butaca.id,
            id_funcion: b.id_funcion,
            monto_abonado: formato.precio,
            puntos_abonados: 0
        }));
    }

    // Arma la compra con lo reservado en la estadia y lo que hay en el carrito, y la crea. Devuelve el id de la compra
    public async  confirmarCompra(idEstadia: string, carrito: ProductoCarritoModel[]):Promise<string>{

        const estadia = await this.estadiaCompraService.getEstadiaPorId(idEstadia);
        if(!estadia || new Date(estadia.vigencia) <= new Date()){
            throw new EstadiaVencidaError();
        }

        const entradas = await this.armarEntradas(idEstadia);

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

        // La estadia ya se uso: se elimina para que no se pueda volver a pagar con las mismas butacas (ej: recargando la pagina)
        eliminarIdEstadia();
        eliminarCarrito();
        await this.estadiaCompraService.eliminar(idEstadia);

        return idCompra;
    }

    // La butaca y la funcion se traen a traves de funcion_butacas
    public async getCompraPorId(id: string):Promise<CompraVisualizacion>{

        const {data,error} = await this.table.select(`*,
            registro_compra_butaca(*, funcion_butaca:funcion_butacas(butaca:butacas(*), funcion:funciones(*, ...salas(numero), pelicula:peliculas(*)))),
            detalle_compras_candy(*, producto:productos_candy(*))`).eq("id", id).maybeSingle<CompraVisualizacion>();

        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new IdNoExiste("No existe una compra con ese id");
        }

        return data;
    }

}
