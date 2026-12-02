import { Service, inject } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { ReservaButacaStorage } from '../../../shared/services/storage/storage-estadia';
import { ReservaButacaTabla } from './reserva-butaca.tabla';
import { ReservaButacaModel } from './reserva-butaca.model';
import { StorageCarrito } from '../../../shared/services/storage/storage-carrito';


@Service()
export class ReservaButacaService {

    private readonly tableName = "estadia_compra";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly reservaButacaStorage = inject(ReservaButacaStorage);
    private readonly carritoStorage = inject(StorageCarrito);

    // La vigencia la pone supabase por defecto (ahora + 5 minutos)


    public async crearNumeroReserva():Promise<ReservaButacaModel>{

        //Si el carrito ya existia lo limpio
        this.carritoStorage.limpiarCarrito()

        const {data,error} = await this.table.insert({}).select().single<ReservaButacaTabla>();

        if(error){
            throw new Error(error.message);
        }

        const reservaButaca = this.mapearPayloadAModel(data);
        this.reservaButacaStorage.guardarNumeroReserva(reservaButaca.numeroEstadia);

        return reservaButaca
    }

    

    public async getMiReserva():Promise<ReservaButacaModel|null>{

        const numeroReserva = this.reservaButacaStorage.getNumeroReserva();

        if(!numeroReserva) return null

        const {data,error} = await this.table.select("*").eq("id",numeroReserva).single<ReservaButacaTabla|null>();

        if(error){
            throw new Error(error.message);
        }

        if(!data) return null

        const reservaModel = this.mapearPayloadAModel(data);

        if(reservaModel.fechaVencimiento <= new Date()) return null

        return reservaModel
    }


    public async eliminarMiReserva():Promise<void>{

        const numero = this.reservaButacaStorage.getNumeroReserva();
        if(!numero)return ;

        const {error} = await this.table.delete().eq("id",numero);

        if(error){
            throw new Error(error.message);
        }

        this.reservaButacaStorage.limpiarReserva();
        this.carritoStorage.limpiarCarrito()
    }

    private mapearPayloadAModel(estadiaTabla: ReservaButacaTabla):ReservaButacaModel{
        
        return{
            numeroEstadia:estadiaTabla.id,
            fechaVencimiento: new Date(estadiaTabla.vigencia)
        }
    }

}
