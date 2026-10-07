import { inject, Service } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { GeneroPeliculaEnum } from '../../enums/genero-pelicula.enum';
import { PeliculaGeneroModel } from '../../models/pelicula.model';
@Service()
export class PeliculaGeneroService {
    
    private readonly nombreTablaPeliculaGeneros = "pelicula_generos";
    private readonly tablaPeliculaGeneros = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaGeneros);

    public async insert(idPelicula: string, generos: GeneroPeliculaEnum[]): Promise<void>{
        const datosInserciones: PeliculaGeneroModel[] = generos.map((item) => (
            {
                id_pelicula: idPelicula,
                genero: item
            }));
        const {data, error} = await this.tablaPeliculaGeneros.insert(datosInserciones);
        if(error){
            console.error(error.message);
            return;
        }
    }

}
