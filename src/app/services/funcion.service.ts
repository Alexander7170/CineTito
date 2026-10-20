import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FuncionCreacionDTO, FuncionModel, FuncionVisualizacion } from '../models/funcion.model';
import { FuncionButacaService } from './funcion-butaca.service';
import { PeliculaService } from './peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../models/pelicula.model';
import { SalaService } from './sala.service';
import { FuncionSinSalaError } from '../erroresPropios/FuncionSinSala';

@Service()
export class FuncionService {

    private readonly tableName = "funciones";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly peliculaService = inject(PeliculaService);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly salaService = inject(SalaService);

    public async crearFunciones(funcionDTO: FuncionCreacionDTO[]):Promise<void>{
        
        await this.asignarSalasAFunciones(funcionDTO);

        const funcionesACrear = funcionDTO.map((m)=>{
            const {fechaFinDate, ...dataCreacion} = m
            return dataCreacion
            })
            
        const {data, error} = await this.table.insert(funcionesACrear).select("id");
        
        if(error){
            throw new Error(error.message);
        }
        console.log("funciones creadas");
        const idFunciones = data.map((f) =>f.id);
        await this.funcionButacaService.crearFunciones(idFunciones);
        
    }

    public async crearUnaFuncion(funcionDTO:FuncionCreacionDTO): Promise<void>{
        
        await this.asignarSalasAFunciones([funcionDTO]);
        
        const {fechaFinDate, ...dataCreacion} = funcionDTO

        const {data, error} = await this.table.insert(dataCreacion).select("id").single();

        if(error){
            throw new Error(error.message);
        }
        console.log("Funcion creada con exito");
        await this.funcionButacaService.crear(data.id);
    }

    private async asignarSalasAFunciones(funcionesCreacion: FuncionCreacionDTO[]):Promise<void>{
        
        const salas = await this.salaService.getSalas();
        const funcionesVisualizacion = await this.getFunciones();
        
        for (const funcionNueva of funcionesCreacion) {

            const funcionNuevaFechaInicio = new Date(funcionNueva.fecha_inicio)
            const funcionNuevaFechaFin = funcionNueva.fechaFinDate;

            for (const sala of salas) {
                
                let salaEstaLibreEseHorario = true;
                for (const funcionExistente of funcionesVisualizacion) {
                    
                    const fechaInicioExistente = new Date(funcionExistente.fecha_inicio);
                    const fechaFinExistente = new Date(fechaInicioExistente);
                    fechaFinExistente.setMinutes(fechaInicioExistente.getMinutes() + 30 + funcionExistente.pelicula.duracion);

                    const seSolapan = funcionNuevaFechaInicio < fechaFinExistente && fechaInicioExistente < funcionNuevaFechaFin;

                    if (seSolapan && sala.numero === funcionExistente.numero) {
                        salaEstaLibreEseHorario = false;
                        break;
                    }
                }
                if (salaEstaLibreEseHorario) {
                    funcionNueva.id_sala = sala.id;
                    break;
                }
            }
            if (funcionNueva.id_sala === undefined) {
                throw new FuncionSinSalaError();
            }
        }
    }

    public async getFunciones(): Promise<FuncionVisualizacion[]>{

        const {data,error} = await this.table.select(`*, ...salas(numero), pelicula:peliculas(*)`)
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }

        return data
    }

    public async getFuncionesDeEseDia(dia: Date):Promise<FuncionVisualizacion[]>{
        const inicioDia = new Date(dia);
        inicioDia.setHours(0, 0, 0, 0);       // 00:00 hora argentina

        const finDia = new Date(inicioDia);
        finDia.setDate(finDia.getDate() + 1); // 00:00 del día siguiente

        const { data, error } = await this.table
            .select("*, ...salas(numero), pelicula:peliculas(*)")
            .gte("fecha_inicio", inicioDia.toISOString())
            .lt("fecha_inicio", finDia.toISOString());

        if (error) throw error;
        return data;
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
