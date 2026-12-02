import { Service, inject } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { FuncionButacaModel } from './funcion-butaca.model';
import { FuncionButacaTabla } from './funcion-butaca.tabla';
import { GetFuncionButacaDTO } from './dto/get-funcion-butaca.dto';
import { ButacaService } from '../butacas/butaca/butaca.service';
import { ReservaButacaService } from '../flujo-compra/estadia-compra/reserva-butaca.service';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ReservaButacaStorage } from '../../shared/services/storage/storage-estadia';

const COLUMNAS_BUTACA = "*, ...butacas(letra_fila, numero_columna, tipo), entrada:entradas(id_compra)";

@Service()
export class FuncionButacaService {

    private readonly tableName = "funcion_butacas";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly butacaService = inject(ButacaService);
    private readonly supabaseService = inject(SupabaseService).Supabase
    private readonly reservaButacaStorage = inject(ReservaButacaStorage);


    public async crear(idFunciones: string[]):Promise<void>{

        const butacas = await this.butacaService.selectAllButacas();

        const funcionesButacas: FuncionButacaTabla[] = butacas.flatMap((b) =>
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
    public async marcarButacaComoReservada(funcionButaca:FuncionButacaTabla):Promise<FuncionButacaModel>{

        const {data, error} = await this.table.update(funcionButaca).eq("id_funcion", funcionButaca.id_funcion).eq("id_butaca", funcionButaca.id_butaca)
            .is("id_estadia_compra", null).select(COLUMNAS_BUTACA).maybeSingle<GetFuncionButacaDTO>();

        // 23503: violacion de FK, la estadia ya no existe en estadia_compra (se vencio y se elimino)
        if(error?.code === "23503"){
            throw new EstadiaVencidaError();
        }
        if(error){
            throw new Error(error.message);
        }

        if(!data){
            return await this.getButaca(funcionButaca.id_funcion, funcionButaca.id_butaca);
        }
        return this.mapearGetFuncionButacaAModel(data, this.reservaButacaStorage.getNumeroReserva());
    }

    public async eliminarReserva(funcionButaca: FuncionButacaTabla):Promise<FuncionButacaModel>{

        const {data, error} = await this.table.update(funcionButaca).eq("id_funcion", funcionButaca.id_funcion).eq("id_butaca", funcionButaca.id_butaca)
            .select(COLUMNAS_BUTACA).single<GetFuncionButacaDTO>();

        if(error){
            throw new Error(error.message);
        }
        return this.mapearGetFuncionButacaAModel(data, this.reservaButacaStorage.getNumeroReserva());
    }

    public async getButaca(idFuncion:string, idButaca:string):Promise<FuncionButacaModel>{

        const {data,error} = await this.selectButacas().eq("id_funcion",idFuncion).eq("id_butaca",idButaca).single();

        if(error){
            throw new Error(error.message);
        }
        return this.mapearGetFuncionButacaAModel(data, this.reservaButacaStorage.getNumeroReserva());
    }

    public async getButacasPorFuncion(idFuncion:string):Promise<FuncionButacaModel[]>{

        const {data,error} = await this.selectButacas().eq("id_funcion",idFuncion);

        if(error){
            throw new Error(error.message);
        }
        return this.mapearButacas(data);
    }

    public async getButacasPorEstadia(idEstadia: string):Promise<FuncionButacaModel[]>{

        const {data,error} = await this.selectButacas().eq("id_estadia_compra",idEstadia);

        if(error){
            throw new Error(error.message);
        }
        return this.mapearButacas(data);
    }

    public async getButacasPorMiEstadia():Promise<FuncionButacaModel[]>{
        const idEstadia = this.reservaButacaStorage.getNumeroReserva();
        if(!idEstadia){
            throw new EstadiaVencidaError();
        }
        return await this.getButacasPorEstadia(idEstadia);
    }

    private selectButacas(){
        return this.table.select<typeof COLUMNAS_BUTACA,GetFuncionButacaDTO>(COLUMNAS_BUTACA);
    }

    private mapearButacas(data: GetFuncionButacaDTO[]):FuncionButacaModel[]{
        const idEstadia = this.reservaButacaStorage.getNumeroReserva();
        return data
            .sort((a, b) => a.letra_fila.localeCompare(b.letra_fila) || a.numero_columna - b.numero_columna)
            .map(funcionButaca => this.mapearGetFuncionButacaAModel(funcionButaca, idEstadia));
    }

    private mapearGetFuncionButacaAModel(getFuncionButaca: GetFuncionButacaDTO, idEstadia: string|null):FuncionButacaModel{
        const esMia = getFuncionButaca.id_estadia_compra !== null && getFuncionButaca.id_estadia_compra === idEstadia;
        return {
            idButaca: getFuncionButaca.id_butaca,
            idFuncion: getFuncionButaca.id_funcion,
            letraFila: getFuncionButaca.letra_fila,
            numeroColumna: getFuncionButaca.numero_columna,
            tipo: getFuncionButaca.tipo,
            esMia: esMia,
            disponible: getFuncionButaca.entrada === null && (getFuncionButaca.id_estadia_compra === null || esMia)
        }
    }


    public suscribirseAButacasDeFuncion(idFuncion: string, callback: (idButaca: string) => void): RealtimeChannel {
            return this.supabaseService.channel(`canal_actualizar_butacas-${crypto.randomUUID()}`).on('postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: this.tableName, filter: `id_funcion=eq.${idFuncion}` },
                    (payload) => callback(payload.new['id_butaca'])).subscribe();
    }
    

    public desuscribirse(canal: RealtimeChannel){
        this.supabaseService.removeChannel(canal);
    }

}
