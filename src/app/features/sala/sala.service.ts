import { Service, inject} from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { SalaModel } from './sala.model';
import { FuncionCreacionDTO } from '../funcion/dto/funcion-creacion.dto';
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
