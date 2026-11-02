import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { EntradaCreacion } from '../models/entrada.model';
import { PeliculaVisualizacion } from '../models/pelicula.model';
@Service()
export class EntradaService {

    private readonly tableName = "entradas"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async crearEntradas(entradas:EntradaCreacion[], idCompra:string):Promise<void>{

        entradas.forEach(entrada=>entrada.id_compra = idCompra);

        const {error} = await this.table.insert(entradas);

        if(error){
            throw new Error(error.message);
        }

    }

    
}
