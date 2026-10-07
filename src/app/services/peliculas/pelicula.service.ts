import { inject, Service } from '@angular/core';
import { PeliculaModel } from '../../models/pelicula.model';
import { SupabaseService } from '../supabase/supabase.service';
import { PeliculaGeneroService } from './pelicula-genero.service';
import { PeliculaFormatoService } from './pelicula-formato.service';
import { PeliculaIdiomaService } from './pelicula-idioma.service';
import { StorageService } from '../supabase/storage.service';
@Service()
export class PeliculaService {
    private readonly peliculaGeneroS = inject(PeliculaGeneroService);
    private readonly peliculaFormatoS = inject(PeliculaFormatoService);
    private readonly peliculaIdiomaS = inject(PeliculaIdiomaService);
    private readonly storageS = inject(StorageService);
    private readonly nombreTablaPeliculas = "peliculas";
    private readonly tablaPeliculas = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculas);
    
    public async getAll(){

    }

    public async getPorID(id:string):Promise<PeliculaModel | null>{

        const {data, error} = await this.tablaPeliculas
            .select("*, pelicula_generos(genero), pelicula_idiomas(idioma), pelicula_formatos(tipo_formato)").eq("id",id).single();

        if(error){
            console.error(error.message);
            return null;
        }
        const pelicula: PeliculaModel = data as PeliculaModel;
        pelicula.generos = data.pelicula_generos.map((g:any) => g.genero);
        pelicula.idiomas = data.pelicula_idiomas.map((g:any) => g.idioma);
        pelicula.formatos = data.pelicula_formatos.map((g:any) => g.tipo_formato);

        return pelicula;
    }
    
    public async crear(pelicula: PeliculaModel, poster:File):Promise<void>{

        // Inserto primero la imagen y reemplazo el resulto al pelicula.url_img
        pelicula.url_img = await this.storageS.subirPosterPelicula(poster);

        const {generos, idiomas, formatos, ...datosTablaPeliculas} = pelicula;

        const {data, error} = await this.tablaPeliculas.insert(datosTablaPeliculas).select("id").single();
        console.log("Pelicula insertada correctamente");
        if(error){
            console.error(error.message);
            return;
        }
        if (!data){
            console.error("No se hizo ninguna insercion");
            return;
        }

        pelicula.id = data.id;
        
        await this.peliculaFormatoS.insert(data.id, formatos);
        await this.peliculaGeneroS.insert(data.id, generos);
        await this.peliculaIdiomaS.insert(data.id, idiomas);
    
    }

    public async desactivar(){

    }
}
