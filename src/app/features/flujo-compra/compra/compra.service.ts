import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { ConfirmarCompraDTO } from './dto/compra-creacion.dto';
import { CompraVisualizacion } from './dto/compra-visualizacion.dto';
import { DetallesCompraCandyService } from '../sector-candy/detalle-compra-candy/detalles-compra-candy.service';
import { EntradaService } from '../entrada/entrada.service';
import { ReservaButacaService } from '../estadia-compra/reserva-butaca.service';
import { EstadiaVencidaError } from '../../../core/errores-propios/estadia-vencida.error';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { EstadoCompraEnum } from './estado-compra.enum';
import { CanjeCandyService } from '../sector-candy/canje-candy/canje-candy.service';
import { ClienteService } from '../../gestion-usuarios/cliente/cliente.service';
import { CuponesDeClientesServices } from '../../gestion-cupones/cupones-de-clientes/cupones-de-clientes.services';
import { getTotalCompra } from '../../../shared/helpers/calcular-total-compra';
import { getPuntosCompra } from '../../../shared/helpers/calcular-puntos-compra';
import { CancelacionHorarioInvalidoError } from '../../../core/errores-propios/cancelacion-horario-invalido.error';
import { CrearEntradasDTO } from '../entrada/dto/crear-entradas-dto';
import { InsertCompraDTO } from './dto/insert-compra.dto';
import { ErroresCodigosEnum } from '../../../core/errores-propios/errores-codigos.enum';
import { CompraCanceladaError } from '../../../core/errores-propios/errores-de-compra/compra-cancelada.error';
import { CompraFueraDeHorarioPermitidoError } from '../../../core/errores-propios/errores-de-compra/compra-fuera-horario-permitido.error';
import { CompraValidadaError } from '../../../core/errores-propios/errores-de-compra/compra-validada.error';
import { DetalleCompraCombosService } from '../detalle-compra-combos/detalle-compra-combos.service';

@Service()
export class CompraService {

    private readonly tableName = "compras"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly detalleCompraCandyService = inject(DetallesCompraCandyService);
    private readonly detalleCompraCombosService = inject(DetalleCompraCombosService);
    private readonly entradaService = inject(EntradaService);
    private readonly reservaButacaService = inject(ReservaButacaService);
    private readonly canjeCandyService = inject(CanjeCandyService);
    private readonly clienteService = inject(ClienteService);
    private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);


    // Devuelve el id de la compra creada
    private async crear(compraCreacionDTO: ConfirmarCompraDTO):Promise<string>{

        const compraInsert: InsertCompraDTO ={
            id_cliente:compraCreacionDTO.id_cliente,
            tipo_cupon:compraCreacionDTO.cuponUsado,
            credito_usado:compraCreacionDTO.creditoUsado,
            descuento:compraCreacionDTO.descuentoAplicado,
            codigo: crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
        }

        const {data,error} = await this.table.insert(compraInsert).select("id").single();

        if(error){
            throw new Error(error.message);
        }
        return data.id;
    }


    // Crea la compra con lo que ya armo CompraEnCursoService. Devuelve el id de la compra
    public async confirmarCompra(compraCreacionDTO: ConfirmarCompraDTO):Promise<string>{

        const reservaButaca = await this.reservaButacaService.getMiReserva()
        if(!reservaButaca) throw new EstadiaVencidaError();

        //Creamos la compra
        const idCompra = await this.crear(compraCreacionDTO);

        //Guardamos en supabase registro de las entradas en una misma tabla.
        const crearEntradasDTO:CrearEntradasDTO = {
            butacasCompradas: compraCreacionDTO.butacasCompradas, idCompra, idFuncion:compraCreacionDTO.idFuncion
        }
        await this.entradaService.crearEntradas(crearEntradasDTO);

        //Guardamos en supabase registro de compra del sector candy
        await this.detalleCompraCandyService.crear(compraCreacionDTO.productosCandy,idCompra);

        await this.detalleCompraCombosService.crear(compraCreacionDTO.combosUsados,idCompra);

        //solo si tiene id cliente intento hacer los canjes
        if(compraCreacionDTO.id_cliente){

            const cliente = await this.clienteService.getClientePorID(compraCreacionDTO.id_cliente);

            let puntosUsados = 0
            compraCreacionDTO.productosCandyCanjeados.forEach(producto=>puntosUsados += producto.cantidad * producto.valor_punto_unitario);
            compraCreacionDTO.butacasCompradas.forEach(butaca=>puntosUsados += butaca.puntosAbonados)
            
            await this.clienteService.updatePuntos(cliente.id, cliente.puntos - puntosUsados);
            
            // Registramos las compras por canje de productos
            await this.canjeCandyService.crear(compraCreacionDTO.productosCandyCanjeados,idCompra);

            //Restamos el credito usado al cliente
            await this.clienteService.updateCredito(cliente.id, cliente.credito - compraCreacionDTO.creditoUsado);

            //Efectuamos el cupon si es que el cliente lo uso
            await this.cuponesDeClientesService.aplicarCupon(cliente.id, compraCreacionDTO.cuponUsado)
        }
        
        await this.reservaButacaService.eliminarMiReserva();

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
            if(error.code === ErroresCodigosEnum.COMPRA_ESTA_CANCELADA) throw new CompraCanceladaError();
            if(error.code === ErroresCodigosEnum.COMPRA_ESTA_FUERA_HORARIO_PERMITIDO) throw new CompraFueraDeHorarioPermitidoError();
            if(error.code === ErroresCodigosEnum.COMPRA_YA_VALIDADA) throw new CompraValidadaError();
            if(error.code === ErroresCodigosEnum.COMPRA_NO_SE_PUEDE_CANCELAR) throw new CancelacionHorarioInvalidoError();
            throw new Error(error.message);
        }

    }



    // GETTERS DE DIFERENTE PARAMETROS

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

    public async getMisComprasPendientes(idCliente:string):Promise<CompraVisualizacion[]>{
        const compras = await this.getPorClientePorEstado(idCliente,EstadoCompraEnum.ABONADA);
        const ahora = new Date();
        return compras.filter(compra => new Date(compra.entradas[0].funcion_butaca.funcion.fecha_inicio) > ahora);
    }

    public async getMisComprasCanceladasPorElCine(idCliente:string):Promise<CompraVisualizacion[]>{
        const compras = await this.getPorClientePorEstado(idCliente,EstadoCompraEnum.CANCELADA);
        const limite = new Date();
        limite.setDate(limite.getDate() - 7);
        return compras.filter(compra => {
            const funcion = compra.entradas[0].funcion_butaca.funcion;
            return funcion.cancelada && new Date(funcion.fecha_inicio) > limite;
        });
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

    // La butaca y la funcion se traen a traves de funcion_butacas. El cliente con su nombre, apellido y mail (de usuarios)
    private readonly selectVisualizacion = `*,
            cliente:clientes(*, ...usuarios(nombre, apellido, mail)),
            entradas(*, funcion_butaca:funcion_butacas(butaca:butacas(*), funcion:funciones(*, ...salas(numero), pelicula:peliculas(*)))),
            detalle_compras_candy(*, producto:productos_candy(*)),
            canjes_candy(*, producto:productos_candy(*)),
            detalle_compras_combos(*, combo:combos(nombre))`;

}
