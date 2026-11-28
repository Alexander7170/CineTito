import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { CompraCreacion } from './dto/compra-creacion.dto';
import { CompraVisualizacion } from './dto/compra-visualizacion.dto';
import { EntradaCreacion } from '../entrada/dto/entrada-creacion.dto';
import { DetalleCompraCandyCreacion } from '../detalle-compra-candy/dto/detalle-compra-candy-creacion.dto';
import { DetallesCompraCandyService } from '../detalle-compra-candy/detalles-compra-candy.service';
import { EntradaService } from '../entrada/entrada.service';
import { EstadiaCompraService } from '../estadia-compra/estadia-compra.service';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { IdNoExiste } from '../../core/errores-propios/id-no-existe.error';
import { limpiarCarrito } from '../../shared/services/storage-carrito';
import { getIdEstadia } from '../../shared/services/storage-estadia';
import { EstadoCompraEnum } from './estado-compra.enum';
import { canjeCandyCreacion } from '../canje-candy/dto/canje-candy-creacion.dto';
import { CanjeCandyService } from '../canje-candy/canje-candy.service';
import { ClienteService } from '../gestion-usuarios/cliente/cliente.service';
import { CuponesDeClientesServices } from '../cupones-de-clientes/cupones-de-clientes.services';
import { getTotalCompra } from '../../shared/helpers/calcular-total-compra';
import { getPuntosCompra } from '../../shared/helpers/calcular-puntos-compra';
import { CancelacionHorarioInvalidoError } from '../../core/errores-propios/cancelacion-horario-invalido.error';

@Service()
export class CompraService {

    private readonly tableName = "compras"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly detalleCompraCandyService = inject(DetallesCompraCandyService);
    private readonly entradaService = inject(EntradaService);
    private readonly estadiaCompraService = inject(EstadiaCompraService);
    private readonly canjeCandyService = inject(CanjeCandyService);
    private readonly clienteService = inject(ClienteService);
    private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);
    // La butaca y la funcion se traen a traves de funcion_butacas. El cliente con su nombre, apellido y mail (de usuarios)
    private readonly selectVisualizacion = `*,
            cliente:clientes(*, ...usuarios(nombre, apellido, mail)),
            entradas(*, funcion_butaca:funcion_butacas(butaca:butacas(*), funcion:funciones(*, ...salas(numero), pelicula:peliculas(*)))),
            detalle_compras_candy(*, producto:productos_candy(*)),
            canjes_candy(*, producto:productos_candy(*))`;


    // Devuelve el id de la compra creada
    private async crear(compra: CompraCreacion):Promise<string>{

        const {data,error} = await this.table.insert(compra).select("id").single();

        if(error){
            throw new Error(error.message);
        }
        return data.id;
    }


    public async getPorId(id: string):Promise<CompraVisualizacion>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("id", id).maybeSingle<CompraVisualizacion>();
        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new IdNoExiste("No existe una compra con ese id");
        }

        return data;
    }


    public async getPorCliente(idCliente: string): Promise<CompraVisualizacion[]> {
    
        const { data, error } = await this.table.select(this.selectVisualizacion).eq("id_cliente", idCliente).order("created_at", { ascending: false });
        
        if(error){
            throw new Error(error.message);
        }
        return data;
    }

    // Una compra debe tener siempre una entrada.
    public async getPorClientePorEstado(idCliente:string, estado: EstadoCompraEnum):Promise<CompraVisualizacion[]>{

        const {data, error} = await this.table.select(this.selectVisualizacion).eq("id_cliente",idCliente).eq("estado_compra",estado).order("created_at", { ascending: false });

        if(error){
            throw new Error(error.message);
        }

        return data;
    }


    public async getPorEstado(estado:EstadoCompraEnum):Promise<CompraVisualizacion[]>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("estado_compra",estado);
        
        if(error){
            throw new Error(error.message);
        }

        return data;
    }


    public async getPorEstadoEntreFechas(estado:EstadoCompraEnum, desde:Date, hasta:Date):Promise<CompraVisualizacion[]>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("estado_compra",estado)
            .gte("created_at", desde.toISOString())
            .lte("created_at", hasta.toISOString());;

        if(error){
            throw new Error(error.message);
        }

        return data;
    }


    public async getPorCodigo(codigo: string):Promise<CompraVisualizacion|null>{

        const {data,error} = await this.table.select(this.selectVisualizacion).eq("codigo", codigo).maybeSingle<CompraVisualizacion>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }


    // Crea la compra con lo que ya armo CompraEnCursoService. Devuelve el id de la compra
    public async confirmarCompra(compra: CompraCreacion, entradas:EntradaCreacion[], productos: DetalleCompraCandyCreacion[], canjes: canjeCandyCreacion[], puntosUsados: number):Promise<string>{

        if(entradas.length === 0){
            throw new Error("No se puede crear una compra sin entradas");
        }

        // Verificacion de que la estadia realmente este activa
        const idEstadia = getIdEstadia();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }
        const estadia = await this.estadiaCompraService.getEstadiaPorId(idEstadia);
        if(!estadia || new Date(estadia.vigencia) <= new Date()){
            throw new EstadiaVencidaError();
        }

        // Los puntos y el credito se leen de la base y no de CompraEnCurso: pudo haberlos gastado en otra pestaña
        const cliente = compra.id_cliente ? await this.clienteService.getClientePorID(compra.id_cliente) : null;
        if(puntosUsados > 0 && (!cliente || cliente.puntos < puntosUsados)){
            throw new Error("No tiene puntos suficientes para los canjes");
        }
        if(compra.credito_usado > 0 && (!cliente || cliente.credito < compra.credito_usado)){
            throw new Error("No tiene credito suficiente");
        }

        // Antes de insertar: si el cupon ya lo uso en otra pestaña, corta aca
        // El de primera compra se consume aunque haya elegido otro o ninguno
        if(compra.id_cliente){
            await this.cuponesDeClientesService.aplicarCupon(compra.id_cliente, compra.tipo_cupon);
        }
        else if(compra.tipo_cupon){
            throw new Error("Un usuario anonimo no puede usar cupones");
        }

        const idCompra = await this.crear(compra);

        await this.entradaService.crearEntradas(entradas, idCompra);
        
        if(productos.length > 0){
            await this.detalleCompraCandyService.crear(productos,idCompra);
        }

        if(canjes.length > 0){
            await this.canjeCandyService.crear(canjes,idCompra);
        }
        
        if(puntosUsados > 0){
            await this.clienteService.updatePuntos(cliente!.id, cliente!.puntos - puntosUsados);
        }
        if(compra.credito_usado > 0){
            await this.clienteService.updateCredito(cliente!.id, cliente!.credito - compra.credito_usado);
        }
        limpiarCarrito();
        await this.estadiaCompraService.eliminarMiEstadia();

        return idCompra;
    }

    
    public async validarCompra(id: string):Promise<void>{

        await this.updateEstadoCompra(id,EstadoCompraEnum.VALIDADA);
    }


    public async cancelarCompra(idcompra:string):Promise<void>{

        //Obtenemos la compra directamente, sin pasarla como referencia. Solucionamos problema de compra desactualizada en dos pestañas
        const compra = await this.getPorId(idcompra);

        if(!compra.cliente){
            throw new Error("No se puede cancelar la compra de un cliente que no existe");
        }
        if(compra.estado_compra !== EstadoCompraEnum.ABONADA){
            throw new Error("La compra solo puede ser cancelada si esta abonada");
        }
        const fechaLimite = new Date();
        fechaLimite.setHours(fechaLimite.getHours()+2)
        if(new Date(compra.entradas[0].funcion_butaca.funcion.fecha_inicio) < fechaLimite ){
            throw new CancelacionHorarioInvalidoError();
        }
        const creditoNuevo = compra.cliente.credito + getTotalCompra(compra);
        const puntosNuevo = compra.cliente.puntos + getPuntosCompra(compra);
        await this.updateEstadoCompra(compra.id,EstadoCompraEnum.CANCELADA);
        await this.clienteService.updateCredito(compra.cliente.id, creditoNuevo);
        await this.clienteService.updatePuntos(compra.cliente.id, puntosNuevo);
    }


    private async updateEstadoCompra(idCompra:string, estado:EstadoCompraEnum){

        const {error} = await this.table.update({estado_compra: estado}).eq("id", idCompra);
        
        if(error){
            throw new Error(error.message);
        }
    }

}
