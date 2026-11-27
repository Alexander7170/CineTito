import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { ReseniaCreacion } from './dto/resenia-creacion.dto';
import { ReseniaModel } from './resenia.model';
import { PeliculaVisualizacion } from '../pelicula/dto/pelicula-visualizacion.dto';

@Service()
export class ReseniaService {

    private readonly tableName = "resenias";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async getPorCliente(idCliente:string):Promise<ReseniaModel[]>{

        const {data,error} = await this.table.select("*").eq("id_cliente", idCliente);

        if(error){
            throw new Error(error.message);
        }
        return data
    }

    public async crear(reseniaCreacion: ReseniaCreacion):Promise<void>{

        const {error} = await this.table.insert(reseniaCreacion);

        if(error){
            throw new Error(error.message);
        }
    }

    public async getAllResenias():Promise<ReseniaModel[]>{

        const {data,error} = await this.table.select("*");

        if(error){
            throw new Error(error.message);
        }

        return data;
    }

    
    // Modifica la lista original con los promedios y los comentarios incrustados
    public async asignarPromediosAPeliculas(peliculas: PeliculaVisualizacion[]):Promise<void>{
        
        const resenias = await this.getAllResenias();

        peliculas.forEach(peli=>{

            peli.resenias = resenias.filter(r => r.id_pelicula === peli.id);

            // Sin reseñas se deja el promedio en undefined
            if(peli.resenias.length > 0){
                peli.promedio = peli.resenias.reduce((total, r) => total + r.calificacion, 0) / peli.resenias.length;
            }
        })

    }

}
