import { inject, Service } from '@angular/core';
import { PeliculaCreacion } from './dto/pelicula-creacion.dto';
import { PeliculaModel } from './pelicula.model';
import { PeliculaUpdate } from './dto/pelicula-update.dto';
import { PeliculaUpdateActividad } from './dto/pelicula-update-actividad.dto';
import { GeneroPeliculaEnum } from '../pelicula-genero/genero-pelicula.enum';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { PeliculaGeneroService } from '../pelicula-genero/pelicula-genero.service';
import { PeliculaFormatoService } from '../pelicula-formato/pelicula-formato.service';
import { PeliculaIdiomaService } from '../pelicula-idioma/pelicula-idioma.service';
import { StorageService } from '../../../core/supabase/storage.service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { PeliculaFormatoCreacion } from '../pelicula-formato/dto/pelicula-formato-creacion.dto';
import { GetPeliculaDTO } from './dto/get-pelicula.dto';
@Service()
export class PeliculaService {

    private readonly peliculaGeneroS = inject(PeliculaGeneroService);
    private readonly peliculaFormatoS = inject(PeliculaFormatoService);
    private readonly peliculaIdiomaS = inject(PeliculaIdiomaService);

    private readonly storageS = inject(StorageService);
    private readonly nombreTablaPeliculas = "peliculas";
    private supabaseService = inject(SupabaseService).Supabase;
    private readonly tablaPeliculas = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculas);
    
    
    /* La cosa es que, cuando se utiliza este metodo, se da por entender que se verifico todos los datos.*/

    public async crear(peliculaACrear: PeliculaCreacion, formatos:PeliculaFormatoCreacion[]):Promise<void>{

        const {file, generos, idiomas, ...peliculaModel} = peliculaACrear;
        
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

    // Igual que el update de productos candy: si se eligio un poster nuevo, se sube y se borra el anterior
    public async update(camposAActualizar: PeliculaUpdate, generos: GeneroPeliculaEnum[], idPelicula: string, file: File|null, urlABorrar: string):Promise<void>{

        if(file){
            camposAActualizar.url_img = await this.storageS.subirPosterPelicula(file);
            await this.storageS.eliminarPosterPelicula(urlABorrar);
        }

        const {error} = await this.tablaPeliculas.update(camposAActualizar).eq("id", idPelicula);
        if(error){
            throw new Error(error.message);
        }

        await this.peliculaGeneroS.actualizar(idPelicula, generos);
    }

    public async updateActividad(pelicula: PeliculaUpdateActividad, idPelicula: string):Promise<void>{

        const {error} = await this.tablaPeliculas.update(pelicula).eq("id",idPelicula);
        if(error){
            throw Error(error.message);
        }
    }

    public suscribirseAPeliculas(callback: () => void): RealtimeChannel {
        return this.supabaseService.channel(`update-peliculas-${crypto.randomUUID()}`).on('postgres_changes',
                { event: 'UPDATE', schema: 'public', table: this.nombreTablaPeliculas },
                () => callback()).subscribe();
    }

    public desuscribirse(canal: RealtimeChannel){
        this.supabaseService.removeChannel(canal);
    }



    // GETTERS




    public async getPelis():Promise<PeliculaModel[]>{

        const {data,error} = await this.selectPeliculas().order("nombre",{ascending:true})
        
        if(error)throw new Error(error.message);
        
        const peliculas = data.map(p=>this.mapearGetPeliculaAModel(p))
        return peliculas
    }

    // Proximamente/Cartelera no se guarda: se calcula comparando la fecha de estreno con hoy.
    // El dia del estreno la pelicula pasa sola de una consulta a la otra, sin actualizar nada
    public async getPeliculasProximamente():Promise<PeliculaModel[]>{

        const {data,error} = await this.selectPeliculas().eq("activo", true).gt("fecha_estreno", new Date().toISOString()).order("nombre",{ascending:true})
        
        if(error) throw new Error(error.message);
        
        const peliculas = data.map(p=>this.mapearGetPeliculaAModel(p))
        return peliculas
    }


    public async get3PeliculasMasVistas():Promise<PeliculaModel[]>{
        
        const {data,error} = await this.selectPeliculas().eq("activo",true).lte("fecha_estreno", new Date().toISOString()).order("vistas",{ascending:false}).limit(3);
        
        if(error) throw new Error(error.message);
        
        const peliculas = data.map(p=>this.mapearGetPeliculaAModel(p))
        return peliculas
    }
    

    public async getCartelera():Promise<PeliculaModel[]>{

        const {data,error} = await this.selectPeliculas().eq("activo", true).lte("fecha_estreno", new Date().toISOString()).order("nombre",{ascending:true})
        
        if(error)throw new Error(error.message);
        
        const peliculas = data.map(p=>this.mapearGetPeliculaAModel(p))
        return peliculas
    }

    public async getPeliculasNoOcultas():Promise<PeliculaModel[]>{

        const {data,error} = await this.selectPeliculas().eq("activo", true).order("nombre",{ascending:true})

        if(error) throw new Error(error.message);
        
        const peliculas = data.map(p=>this.mapearGetPeliculaAModel(p))
        return peliculas
    }


    public async getPorID(id:string):Promise<PeliculaModel>{

        const {data,error} = await this.selectPeliculas().eq("id",id).maybeSingle()

        if(error)throw new Error(error.message);
        
        if(!data) throw new IdNoExiste();

        const pelicula = this.mapearGetPeliculaAModel(data)
        return pelicula
    }



    private selectPeliculas(){
        return this.tablaPeliculas.select<"*, ...pelicula_generos(generos:genero), formatosDisponibles:pelicula_formatos(formato:tipo_formato, precio_preventa), ...pelicula_idiomas(idiomas:idioma)", GetPeliculaDTO>(
            "*, ...pelicula_generos(generos:genero), formatosDisponibles:pelicula_formatos(formato:tipo_formato, precio_preventa), ...pelicula_idiomas(idiomas:idioma)"
        );
    }

    private mapearGetPeliculaAModel(getPeliculaDTO:GetPeliculaDTO):PeliculaModel{
        return {
            id: getPeliculaDTO.id,
            activo:getPeliculaDTO.activo,
            clasificacion:getPeliculaDTO.clasificacion,
            formatosDisponibles:getPeliculaDTO.formatosDisponibles,
            nombre:getPeliculaDTO.nombre,
            idiomas:getPeliculaDTO.idiomas,
            generos:getPeliculaDTO.generos,
            vistas:getPeliculaDTO.vistas,
            url_img:getPeliculaDTO.url_img,
            sinopsis:getPeliculaDTO.sinopsis,
            fecha_estreno: new Date(getPeliculaDTO.fecha_estreno),
            duracion:getPeliculaDTO.duracion
        }
    }


}
