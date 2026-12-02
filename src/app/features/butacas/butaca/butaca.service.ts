import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { ButacaModel } from './butaca.model';

@Service()
export class ButacaService {

    private readonly tableName = "butacas"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async selectAllButacas():Promise<ButacaModel[]>{

        const {data,error} = await this.table.select("*");

        if(error){
            throw new Error(error.message);
        }

        return data as ButacaModel[];
    }


}
