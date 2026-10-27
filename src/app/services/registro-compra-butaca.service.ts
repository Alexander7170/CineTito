import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { RegistroCompraCreacion } from '../models/registro-compra-butaca.model';
@Service()
export class RegistroCompraButacaService {

    private readonly tableName = "registro_compra_butaca"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async crearRegistros(entradas:RegistroCompraCreacion[], idCompra:string):Promise<void>{

        entradas.forEach(entrada=>entrada.id_compra = idCompra);

        const {error} = await this.table.insert(entradas);

        if(error){
            throw new Error(error.message);
        }

    }

}
