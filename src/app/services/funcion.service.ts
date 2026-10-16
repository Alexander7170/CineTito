import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FuncionCreacionDTO } from '../models/funcion.model';
import { FuncionButacaService } from './funcion-butaca.service';

@Service()
export class FuncionService {

    private readonly tableName = "funciones";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    private readonly funcionButacaService = inject(FuncionButacaService);

    public async crear(funcionDTO: FuncionCreacionDTO):Promise<void>{
    
        const {data, error} = await this.table.insert(funcionDTO).select("id").single();
        
        if(error){
            throw new Error(error.message);
        }
        console.log("funcion creada");
        await this.funcionButacaService.crear(data.id);

    }

}
