import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { TipoButacaModel, TipoButacaUpdatePrecio } from '../models/tipo-butaca.model';
import { TipoButacaEnum } from '../enums/tipo-butaca.enum';

@Service()
export class TipoButacaService {

    private readonly tableName = "tipos_butaca"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);



    public async modificarRecargoVIP(precio: number):Promise<void>{

        const camposUpdate:TipoButacaUpdatePrecio = {precio_extra:precio}

        const {error} = await this.table.update(camposUpdate).eq("tipo",TipoButacaEnum.VIP);

        if(error){
            throw new Error(error.message);
        }

    }

    public async getAll():Promise<TipoButacaModel[]>{

        const {data,error} = await this.table.select("*");

        if(error){
            throw new Error(error.message);
        }
        return data
    }

    public async getRecargoVIP():Promise<number>{

        const {data,error} = await this.table.select("precio_extra").eq("tipo",TipoButacaEnum.VIP).single();

        if(error){
            throw new Error(error.message);
        }
        return data.precio_extra

    }



}
