import { inject, Service } from '@angular/core';
import { PeliculaCreacion, PeliculaModel, PeliculaModificacion, PeliculaVisualizacion } from '../../models/pelicula.model';
import { SupabaseService } from '../supabase/supabase.service';
import { PeliculaGeneroService } from './pelicula-genero.service';
import { PeliculaFormatoService } from './pelicula-formato.service';
import { PeliculaIdiomaService } from './pelicula-idioma.service';
import { StorageService } from '../supabase/storage.service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { EstadoPeliculaEnum } from '../../enums/estado-pelicula.enum';
import { IdNoExiste } from '../../erroresPropios/IdNoExiste';
@Service()
export class PeliculaService {

    private readonly peliculaGeneroS = inject(PeliculaGeneroService);
    private readonly peliculaFormatoS = inject(PeliculaFormatoService);
    private readonly peliculaIdiomaS = inject(PeliculaIdiomaService);
    private readonly storageS = inject(StorageService);
    private readonly nombreTablaPeliculas = "peliculas";
    private supabaseService = inject(SupabaseService).Supabase;
    private readonly tablaPeliculas = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculas);
    

    public async getPelis():Promise<PeliculaVisualizacion[]>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.EN_CARTELERA, EstadoPeliculaEnum.OCULTO, EstadoPeliculaEnum.PROXIMAMENTE]);
    }

    public async getPeliculasProximamente():Promise<PeliculaVisualizacion[]>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.PROXIMAMENTE]);
    }

    public async getCartelera():Promise<PeliculaVisualizacion[]>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.EN_CARTELERA]);
    }
    public async getPeliculasNoOcultas():Promise<PeliculaVisualizacion[]>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.EN_CARTELERA, EstadoPeliculaEnum.PROXIMAMENTE]);
    }


    public async getPorID(id:string):Promise<PeliculaVisualizacion>{
        const {data,error} = await this.tablaPeliculas.select(
            `*,
            ${this.peliculaGeneroS.generosSQL},
            ${this.peliculaFormatoS.formatosSQL},
            ${this.peliculaIdiomaS.idiomasSQL}`).eq("id",id).maybeSingle()
            .overrideTypes<PeliculaVisualizacion, {merge:false}>()

        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new IdNoExiste();
        }
        return data;
    }

    private async getPeliculasPorEstados(estados: EstadoPeliculaEnum[]):Promise<PeliculaVisualizacion[]>{
        const {data,error} = await this.tablaPeliculas.select(
            `*,
            ${this.peliculaGeneroS.generosSQL}, 
            ${this.peliculaFormatoS.formatosSQL},
            ${this.peliculaIdiomaS.idiomasSQL}`).in("estado_pelicula",estados).order("nombre",{ascending:true})
            .overrideTypes<PeliculaVisualizacion[], {merge:false}>();
        if(error){
            throw new Error(error.message);
        }
        return data
    }
    
    
    /* La cosa es que, cuando se utiliza este metodo, se da por entender que se verifico todos los datos.*/

    public async crear(peliculaACrear: PeliculaCreacion):Promise<void>{

        const {file, generos, idiomas, formatos, ...peliculaModel} = peliculaACrear;
        
        // Insercion y obtencion de la URL imagen
        peliculaModel.url_img = await this.storageS.subirPosterPelicula(file);
        
        const {data, error} = await this.tablaPeliculas.insert({...peliculaModel}).select("*").single();

        if(error){
            throw new Error(error.message);
        }

        console.log("Pelicula insertada");

        const idPelicula = data.id;
        
        await this.peliculaFormatoS.crear(idPelicula, formatos);
        await this.peliculaGeneroS.crear(idPelicula, generos);
        await this.peliculaIdiomaS.crear(idPelicula, idiomas);
    }

    public async modificarPelicula(peliculaModificacion: PeliculaModificacion):Promise<void>{

        const {error} = await this.tablaPeliculas.update(peliculaModificacion).eq("id",peliculaModificacion.id);
        if(error){
            throw Error(error.message);
        }
        
        console.log("Pelicula modificada con exito")
    }

    public suscribirseAPeliculas(callback: () => void): RealtimeChannel {
        return this.supabaseService.channel(`update-peliculas-${crypto.randomUUID()}`).on('postgres_changes',
                { event: 'UPDATE', schema: 'public', table: this.nombreTablaPeliculas },
                () => callback()).subscribe();
    }

    public desuscribirse(canal: RealtimeChannel){
        this.supabaseService.removeChannel(canal);
    }


}
