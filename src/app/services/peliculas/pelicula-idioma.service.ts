import { inject, Service } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { PeliculaIdiomasModel } from '../../models/pelicula.model';
import { IdiomaEnum } from '../../enums/idioma.enum';

@Service()
export class PeliculaIdiomaService {

    private readonly nombreTablaPeliculaIdioma = "pelicula_idiomas";
    private readonly tablaPeliculaIdioma = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaIdioma);

    public async crear(idPelicula: string, idiomas: IdiomaEnum[]): Promise<void>{
        const datosInserciones: PeliculaIdiomasModel[] = idiomas.map((item) => (
            {
                id_pelicula: idPelicula,
                idioma :item
            }));
        const {error} = await this.tablaPeliculaIdioma.insert(datosInserciones);
        if(error){
            console.error(error.message);
            return;
        }
        console.log("Idiomas de peliculas insertados ");
    }

    public get idiomasSQL():string{
        return `...${this.nombreTablaPeliculaIdioma}(idioma)`
    }

    public delete(idiomasDePelicula: PeliculaIdiomasModel[]){
    }
    public update(idPelicula:string, idiomas:IdiomaEnum[]){
    }

}
