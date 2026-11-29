import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { PeliculaIdiomasTabla } from './pelicula-idioma.tabla';
import { IdiomaEnum } from '../../../shared/enums/idioma.enum';

@Service()
export class PeliculaIdiomaService {

    private readonly nombreTablaPeliculaIdioma = "pelicula_idiomas";
    private readonly tablaPeliculaIdioma = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaIdioma);

    public async crear(idPelicula: string, idiomas: IdiomaEnum[]): Promise<void>{
        const datosInserciones: PeliculaIdiomasTabla[] = idiomas.map((item) => (
            {
                id_pelicula: idPelicula,
                idioma :item
            }));
        const {error} = await this.tablaPeliculaIdioma.insert(datosInserciones);
        if(error){
            throw Error(error.message);
        }
        console.log("Idiomas de peliculas insertados ");
    }

    public get idiomasSQL():string{
        return `...${this.nombreTablaPeliculaIdioma}(idioma)`
    }
}
