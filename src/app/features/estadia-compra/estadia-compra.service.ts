import { Service, inject } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { EstadiaCompraModel } from './estadia-compra.model';
import { getIdEstadia, limpiarEstadia } from '../../shared/services/storage-estadia';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { IdNoExiste } from '../../core/errores-propios/id-no-existe.error';


@Service()
export class EstadiaCompraService {

    private readonly tableName = "estadia_compra";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    // La vigencia la pone supabase por defecto (ahora + 5 minutos)
    public async crear():Promise<EstadiaCompraModel>{

        const {data,error} = await this.table.insert({}).select().single<EstadiaCompraModel>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    public async getEstadiaPorId(id: string):Promise<EstadiaCompraModel|null>{

        const {data,error} = await this.table.select("*").eq("id",id).maybeSingle<EstadiaCompraModel>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    // Al eliminar la estadia, supabase pone en null id_estadia_compra de sus butacas (ON DELETE SET NULL)
    public async eliminarMiEstadia():Promise<void>{

        const id = getIdEstadia()
        if(!id){
            throw new IdNoExiste();
        }
        const {error} = await this.table.delete().eq("id",id);

        if(error){
            throw new Error(error.message);
        }
        limpiarEstadia();
    }

    public async eliminarEstadiasVencidas():Promise<void>{

        // "now" lo interpreta postgres como la hora del servidor, no la de la PC del usuario
        const {error} = await this.table.delete().lt("vigencia", "now");

        if(error){
            throw new Error(error.message);
        }
    }

}
