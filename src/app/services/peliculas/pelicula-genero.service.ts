import { inject, Service } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { GeneroPeliculaEnum } from '../../enums/genero-pelicula.enum';
import { PeliculaGeneroModel } from '../../models/pelicula.model';
@Service()
export class PeliculaGeneroService {
    
    private readonly nombreTablaPeliculaGeneros = "pelicula_generos";
    private readonly tablaPeliculaGeneros = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaGeneros);

    public async crear(idPelicula: string, generos: GeneroPeliculaEnum[]): Promise<void>{
        const datosInserciones: PeliculaGeneroModel[] = generos.map((item) => (
            {
                id_pelicula: idPelicula,
                genero: item
            }));
        const { error} = await this.tablaPeliculaGeneros.insert(datosInserciones);
        if(error){
            throw Error(error.message);
        }
        console.log("Generos de pelicula insertados")
    }

    // Reemplaza los generos de la pelicula: borra los que tenia y carga los nuevos
    public async actualizar(idPelicula: string, generos: GeneroPeliculaEnum[]): Promise<void>{

        const {error} = await this.tablaPeliculaGeneros.delete().eq("id_pelicula", idPelicula);
        if(error){
            throw Error(error.message);
        }
        await this.crear(idPelicula, generos);
    }

    public get generosSQL():string{
        return `...${this.nombreTablaPeliculaGeneros}(genero)`
    }

}
