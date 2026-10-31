import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FuncionCreacionDTO, FuncionModel, FuncionVisualizacion } from '../models/funcion.model';
import { FuncionButacaService } from './funcion-butaca.service';
import { PeliculaService } from './peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../models/pelicula.model';
import { SalaService } from './sala.service';
import { FuncionSinSalaError } from '../erroresPropios/FuncionSinSala';
import { getFechaFin } from '../utils/fechas';

@Service()
export class FuncionService {

    private readonly tableName = "funciones";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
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
        await this.funcionButacaService.crear(idFunciones);
    }


    private async asignarSalasAFunciones(funcionesCreacion: FuncionCreacionDTO[]):Promise<void>{
        
        const salas = await this.salaService.getSalas();
        const funcionesVisualizacion = await this.getAll();
        
        for (const funcionNueva of funcionesCreacion) {

            const funcionNuevaFechaInicio = new Date(funcionNueva.fecha_inicio)
            const funcionNuevaFechaFin = funcionNueva.fechaFinDate;

            for (const sala of salas) {
                
                let salaEstaLibreEseHorario = true;
                for (const funcionExistente of funcionesVisualizacion) {
                    
                    const fechaInicioExistente = new Date(funcionExistente.fecha_inicio);
                    const fechaFinExistente = getFechaFin(fechaInicioExistente,funcionExistente.pelicula.duracion)
                    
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


    public async getAll(): Promise<FuncionVisualizacion[]>{

        const {data,error} = await this.table.select(`*, ...salas(numero), pelicula:peliculas(*)`)
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }

        return data
    }


    public async getPorDia(dia: Date):Promise<FuncionVisualizacion[]>{
        const inicioDia = new Date(dia);
        inicioDia.setHours(0, 0, 0, 0);       // 00:00 hora argentina

        const finDia = new Date(inicioDia);
        finDia.setDate(finDia.getDate() + 1); // 00:00 del día siguiente

        const { data, error } = await this.table.select("*, ...salas(numero), pelicula:peliculas(*)")
            .gte("fecha_inicio", inicioDia.toISOString()).lt("fecha_inicio", finDia.toISOString());

        if (error) throw error;
        return data;
    }

    
    public async getPorID(id:string):Promise<FuncionVisualizacion>{

        const {data,error} = await this.table.select(`*, ...salas(numero), pelicula:peliculas(*)`).eq("id",id).maybeSingle<FuncionVisualizacion>()
        
        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new Error("No existe un id asi");
        }
        return data

    }
        

    public async getPorPeli(pelicula: PeliculaVisualizacion):Promise<FuncionVisualizacion[]>{

        const {data,error} = await this.table.select(`*, ...salas(numero), pelicula:peliculas(*)`).eq("id_pelicula",pelicula.id)
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }
        return data;
    }

    // Funciones de la pelicula desde ahora hasta los proximos 8 dias (hoy + 7), ordenadas por fecha
    public async getProximas8DaysPorPeli(pelicula:PeliculaVisualizacion):Promise<FuncionVisualizacion[]>{

        const ahora = new Date();
        const limite = new Date(ahora);
        limite.setHours(0, 0, 0, 0);            // 00:00 de hoy (hora local)
        limite.setDate(limite.getDate() + 8);   // 00:00 del 9no dia -> entran hoy y los 7 dias siguientes

        const {data,error} = await this.table.select("*, ...salas(numero)").eq("id_pelicula",pelicula.id)
            .gte("fecha_inicio", ahora.toISOString())    // solo las que todavia no empezaron
            .lt("fecha_inicio", limite.toISOString())
            .order("fecha_inicio")
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }

        return data.map((f)=>{
            f.pelicula = pelicula;
            return f;
        });
    }

    public async getProximas(): Promise<FuncionVisualizacion[]>{

        const {data,error} = await this.table.select(`*, ...salas(numero), pelicula:peliculas(*)`)
            .gte("fecha_inicio", new Date().toISOString())   // solo las que todavia no empezaron
            .order("fecha_inicio")
            .overrideTypes<FuncionVisualizacion[], {merge:false}>();

        if(error){
            throw new Error(error.message);
        }

        return data
    }

    public async isDisponible(idFuncion: string):Promise<boolean>{
        
        const butacasDeEsaFuncion = await this.funcionButacaService.getButacasPorFuncion(idFuncion);
        return  butacasDeEsaFuncion.some(butaca => butaca.entrada === null && butaca.id_estadia_compra === null);
    }

}
