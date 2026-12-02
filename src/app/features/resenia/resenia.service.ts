import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { ReseniaCreacion } from './dto/resenia-creacion.dto';
import { ReseniaModel } from './resenia.model';
import { PeliculaModel } from '../pelicula/pelicula/pelicula.model';

@Service()
export class ReseniaService {

    private readonly tableName = "resenias";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    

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

    public async getPorPeli(peliculaId:string):Promise<ReseniaModel[]>{

        const {data,error} = await this.table.select("*").eq("id_pelicula",peliculaId)

        if(error) throw new Error(error.message);

        return data;
    }

    public async getPorCliente(idCliente:string):Promise<ReseniaModel[]>{

        const {data,error} = await this.table.select("*").eq("id_cliente", idCliente);

        if(error){
            throw new Error(error.message);
        }
        return data
    }

    
    // Modifica la lista original con los promedios y los comentarios incrustados
    public async asignarPromediosAPeliculas(peliculas: PeliculaModel[]):Promise<void>{
        
        const resenias = await this.getAllResenias();

        peliculas.forEach(peli=>{

            const reseniaDeEsaPeli = resenias.filter(resenia =>resenia.id_pelicula === peli.id);

            if(reseniaDeEsaPeli.length > 0){
                peli.promedio = reseniaDeEsaPeli.reduce((total, r) => total + r.calificacion, 0) / reseniaDeEsaPeli.length;
            }
        })
    }

}
