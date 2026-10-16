import { inject, Service } from '@angular/core';
import { PeliculaCreacion, PeliculaModel, PeliculaModificacion, PeliculaVisualizacion } from '../../models/pelicula.model';
import { SupabaseService } from '../supabase/supabase.service';
import { PeliculaGeneroService } from './pelicula-genero.service';
import { PeliculaFormatoService } from './pelicula-formato.service';
import { PeliculaIdiomaService } from './pelicula-idioma.service';
import { StorageService } from '../supabase/storage.service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { EstadoPeliculaEnum } from '../../enums/estado-pelicula.enum';
@Service()
export class PeliculaService {

    private readonly peliculaGeneroS = inject(PeliculaGeneroService);
    private readonly peliculaFormatoS = inject(PeliculaFormatoService);
    private readonly peliculaIdiomaS = inject(PeliculaIdiomaService);
    private readonly storageS = inject(StorageService);
    private readonly nombreTablaPeliculas = "peliculas";

    private supabaseService = inject(SupabaseService).Supabase;
    private readonly tablaPeliculas = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculas);
    
    
    public async getPelis():Promise<PeliculaVisualizacion[]|null>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.EN_CARTELERA, EstadoPeliculaEnum.OCULTO, EstadoPeliculaEnum.PROXIMAMENTE]);
    }

    public async getPeliculasProximamente():Promise<PeliculaVisualizacion[]|null>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.PROXIMAMENTE]);
    }

    public async getCartelera():Promise<PeliculaVisualizacion[]|null>{
        return await this.getPeliculasPorEstados([EstadoPeliculaEnum.EN_CARTELERA]);
    }

    public async getPorID(id:string):Promise<PeliculaVisualizacion|null>{
        const {data,error} = await this.tablaPeliculas.select(
            `*,
            ${this.peliculaGeneroS.generosSQL},
            ${this.peliculaFormatoS.formatosSQL},
            ${this.peliculaIdiomaS.idiomasSQL}`).eq("id",id).single()
            .overrideTypes<PeliculaVisualizacion, {merge:false}>()
        if(error){
            console.error(error.message);
            return null;
        }
        return data;
    }

    private async getPeliculasPorEstados(estados: EstadoPeliculaEnum[]):Promise<PeliculaVisualizacion[]|null>{
        const {data,error} = await this.tablaPeliculas.select(
            `*,
            ${this.peliculaGeneroS.generosSQL}, 
            ${this.peliculaFormatoS.formatosSQL},
            ${this.peliculaIdiomaS.idiomasSQL}`).in("estado_pelicula",estados).order("nombre",{ascending:true})
            .overrideTypes<PeliculaVisualizacion[], {merge:false}>();
        if(error){
            console.error(error.message);
            return null
        }
        return data
    }

    
    
    /* La cosa es que, cuando se utiliza este metodo, se da por entender que se verifico todos los datos.*/

    public async crear(peliculaACrear: PeliculaCreacion):Promise<void>{

        if(!peliculaACrear){
            console.error("El parametro es invalido");
            return;
        }
        const {file, generos, idiomas, formatos, ...datosExtras} = peliculaACrear;
        
        // Insercion y obtencion de la URL imagen
        const urlIMG = await this.storageS.subirPosterPelicula(file);
        if(!urlIMG){
            return;
        }
        const {data, error} = await this.tablaPeliculas.insert({...datosExtras, url_img:urlIMG}).select("*").single();

        if(error){
            console.error(error.message);
            return;
        }
        if(!data){
            console.error("La data del insert es invalida");
            return;
        }

        console.log("Pelicula insertada");

        const idPelicula = data.id;
        
        await this.peliculaFormatoS.crear(idPelicula, formatos);
        await this.peliculaGeneroS.crear(idPelicula, generos);
        await this.peliculaIdiomaS.crear(idPelicula, idiomas);
    }

    public async actualizarActividad(idPelicula:string,estaEnCartelera:boolean):Promise<boolean>{
        const {error} = await this.tablaPeliculas.update({esta_en_cartelera:estaEnCartelera}).eq("id",idPelicula);
        if(error){
            console.log(error.message);
            return false;
        }
        return true
    }

    public async modificarPelicula(peliculaModificacion: PeliculaModificacion):Promise<void>{
        console.log(peliculaModificacion.estado_pelicula)
        const {error} = await this.tablaPeliculas.update(peliculaModificacion).eq("id",peliculaModificacion.id);
        if(error){
            console.log(error.message);
            return ;
        }
        console.log("Pelicula modificada con exito")
    }

    public suscribirseAPeliculas(callback: () => void): RealtimeChannel {
        return this.supabaseService.channel('update-peliculas')
            .on('postgres_changes',
                { event: 'UPDATE', schema: 'public', table: this.nombreTablaPeliculas },
                () => callback()
        ).subscribe();
    }

    public desuscribirse(canal: RealtimeChannel){
        this.supabaseService.removeChannel(canal);
    }

    ngOnInit(){
        
    }
}
