import { Service, inject } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { FuncionButacaConPrecio } from './dto/funcion-butaca-con-precio.dto';
import { FuncionButacaModel } from './funcion-butaca.model';
import { FuncionButacaVisualizacion } from './dto/funcion-butaca-visualizacion.dto';
import { ButacaService } from '../butaca/butaca.service';
import { EstadiaCompraService } from '../estadia-compra/estadia-compra.service';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { RealtimeChannel } from '@supabase/supabase-js';
import { getIdEstadia } from '../../shared/services/storage-estadia';
@Service()
export class FuncionButacaService {

    private readonly tableName = "funcion_butacas";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly butacaService = inject(ButacaService);
    private readonly estadiaCompraService = inject(EstadiaCompraService);
    private readonly supabaseService = inject(SupabaseService).Supabase


    public async crear(idFunciones: string[]):Promise<void>{

        const butacas = await this.butacaService.selectAllButacas();

        const funcionesButacas: FuncionButacaModel[] = butacas.flatMap((b) =>
            idFunciones.map((id) => ({
                id_butaca: b.id,
                id_funcion: id,
                id_estadia_compra: null
            }))
        );

        const {error} = await this.table.insert(funcionesButacas);

        if(error){
            throw new Error(error.message);
        }
    }

    // Solo la reserva si sigue libre, si otro la reservo antes no se pisa
    public async marcarButacaComoReservada(funcionButaca:FuncionButacaModel):Promise<void>{

        const {error} = await this.table.update(funcionButaca).eq("id_funcion", funcionButaca.id_funcion).eq("id_butaca", funcionButaca.id_butaca)
            .is("id_estadia_compra", null);

        // 23503: violacion de FK, la estadia ya no existe en estadia_compra (se vencio y se elimino)
        if(error?.code === "23503"){
            throw new EstadiaVencidaError();
        }
        if(error){
            throw new Error(error.message);
        }
    }

    public async eliminarReserva(funcionButaca: FuncionButacaModel):Promise<void>{

        const {error} = await this.table.update(funcionButaca).eq("id_funcion", funcionButaca.id_funcion).eq("id_butaca", funcionButaca.id_butaca);

        if(error){
            throw new Error(error.message);
        }
    }

    public async getButacasPorFuncion(idFuncion:string):Promise<FuncionButacaVisualizacion[]>{

        // Antes de traer las butacas se eliminan las estadias vencidas, asi se liberan sus butacas
        await this.estadiaCompraService.eliminarEstadiasVencidas();

        const {data,error} = await this.table.select("*, butaca:butacas(*), entrada:entradas(id_compra)").eq("id_funcion",idFuncion).
        overrideTypes<FuncionButacaVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }
        return data;
    }

    
    public async getButacasPorEstadia(idEstadia: string):Promise<FuncionButacaConPrecio[]>{

        const {data,error} = await this.table.select("*, butaca:butacas(*), funcion:funciones(id_pelicula, tipo_formato:formato, formato:formatos(precio, puntos), pelicula:peliculas(fecha_estreno))").eq("id_estadia_compra",idEstadia).
        overrideTypes<FuncionButacaConPrecio[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }
        return data
    }

    public async getButacasPorMiEstadia(){
        const idEstadia = getIdEstadia();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }
        return await this.getButacasPorEstadia(idEstadia);
    }


    public suscribirseAPeliculas(callback: () => void): RealtimeChannel {
            return this.supabaseService.channel(`canal_actualizar_butacas-${crypto.randomUUID()}`).on('postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: this.tableName },
                    () => callback()).subscribe();
    }
    

    public desuscribirse(canal: RealtimeChannel){
        this.supabaseService.removeChannel(canal);
    }

}
