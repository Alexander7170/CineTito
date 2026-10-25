import { Service, inject } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { EstadiaCompraModel } from '../models/estadia-compra.model';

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

    public async getEstadiaPorId(idEstadia: string):Promise<EstadiaCompraModel|null>{

        const {data,error} = await this.table.select("*").eq("id",idEstadia).maybeSingle<EstadiaCompraModel>();

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    // Al eliminar la estadia, supabase pone en null id_estadia_compra de sus butacas (ON DELETE SET NULL)
    public async eliminar(idEstadia: string):Promise<void>{

        const {error} = await this.table.delete().eq("id",idEstadia);

        if(error){
            throw new Error(error.message);
        }
    }

    public async eliminarVencidas():Promise<void>{

        // "now" lo interpreta postgres como la hora del servidor, no la de la PC del usuario
        const {error} = await this.table.delete().lt("vigencia", "now");

        if(error){
            throw new Error(error.message);
        }
    }

}
