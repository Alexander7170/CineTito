import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FormatoModel } from '../models/formato.model';
import { TipoFormatoEnum } from '../enums/tipo-formato.enum';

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

    public async getDatosFormato(formato: TipoFormatoEnum):Promise<FormatoModel>{

        const {data,error} = await this.table.select("*").eq("tipo",formato).single();
        
        if(error){
            throw new Error(error.message);
        }

        return data as FormatoModel;

    }


    public async modificarFormato(formatoAModificar: FormatoModel):Promise<void>{

        const {tipo, ...demasDatos} = formatoAModificar;
        
        const {error} = await this.table.update(demasDatos).eq("tipo",tipo);

        if(error){
            throw new Error(error.message);
        }
    }
}
