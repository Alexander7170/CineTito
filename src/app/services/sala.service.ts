import { Service, inject} from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { SalaModel } from '../models/sala.model';
import { FuncionCreacionDTO } from '../models/funcion.model';
@Service()
export class SalaService {

    private readonly tableName = "salas"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async getSalas():Promise<SalaModel[]>{
        
        const {data,error} = await this.table.select("*");

        if(error){
            throw new Error(error.message);
        }

        return data

    }

}
