import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FormatoModel } from '../models/formato.model';

@Service()
export class FormatoService {

    private readonly tableName = "formatos";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    

    public async getFormatosConValores():Promise<FormatoModel[]>{

        const {data,error} = await this.table.select("*");
        if(error){
            throw new Error(error.message);
        }
        return data as FormatoModel[];
    }

}
