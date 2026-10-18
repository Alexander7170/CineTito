import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FuncionCreacionDTO, FuncionModel, FuncionVisualizacion } from '../models/funcion.model';
import { FuncionButacaService } from './funcion-butaca.service';
import { PeliculaService } from './peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../models/pelicula.model';

@Service()
export class FuncionService {

    private readonly tableName = "funciones";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly peliculaService = inject(PeliculaService);
    private readonly funcionButacaService = inject(FuncionButacaService);

    public async crear(funcionDTO: FuncionCreacionDTO):Promise<void>{
    
        const {data, error} = await this.table.insert(funcionDTO).select("id").single();
        
        if(error){
            throw new Error(error.message);
        }
        console.log("funcion creada");
        await this.funcionButacaService.crear(data.id);
    }

    public async getFuncionesPorPeli(pelicula: PeliculaVisualizacion):Promise<FuncionVisualizacion[]>{
        
        const {data,error} = await this.table.select(`*, ...salas(numero)`).eq("id_pelicula",pelicula.id)
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }

        const funcionVisualizacion:FuncionVisualizacion[] = data.map((f)=>{
            f.pelicula = pelicula;
            return f;
            });
        
        return funcionVisualizacion;
    }

}
