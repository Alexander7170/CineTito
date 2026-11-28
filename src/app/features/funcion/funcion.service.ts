import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { FuncionCreacionDTO } from './dto/funcion-creacion.dto';
import { FuncionModel } from './funcion.model';
import { FuncionVisualizacion } from './dto/funcion-visualizacion.dto';
import { FuncionButacaService } from '../funcion-butaca/funcion-butaca.service';
import { PeliculaService } from '../pelicula/pelicula.service';
import { PeliculaVisualizacion } from '../pelicula/dto/pelicula-visualizacion.dto';
import { SalaService } from '../sala/sala.service';
import { FuncionSinSalaError } from '../../core/errores-propios/funcion-sin-sala.error';
import { getFechaFin, hoyTexto, isFechaEstrenoFutura } from '../../shared/helpers/fechas';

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
    // Funciones que ya se pueden comprar, sin tope de dias:
    // - En cartelera: todas las que todavia no empezaron
    // - Proximamente con preventa: desde 7 dias antes del estreno, solo las de formatos con precio de preventa
    // - Proximamente sin preventa (o a mas de 7 dias del estreno): ninguna, la venta todavia no abrio
    public async getDisponiblesVentaPorPelicula(pelicula:PeliculaVisualizacion): Promise<FuncionVisualizacion[]>{

        let consulta = this.table.select("*, ...salas(numero)").eq("id_pelicula",pelicula.id);

        if(isFechaEstrenoFutura(pelicula.fecha_estreno)){
            const formatosConPreventa = pelicula.peliculaFormato
                .filter(pf => pf.precio_preventa !== null)
                .map(pf => pf.tipo_formato);

            if(pelicula.fecha_estreno > hoyTexto(7) || formatosConPreventa.length === 0){
                return [];
            }
            consulta = consulta.in("formato", formatosConPreventa);
        }

        // Verificacion: ni funciones que ya empezaron ni anteriores al estreno (00:00 hora local de ese dia)
        const ahora = new Date();
        const inicioEstreno = new Date(`${pelicula.fecha_estreno}T00:00`);
        const desde = inicioEstreno > ahora ? inicioEstreno : ahora;

        const {data,error} = await consulta
            .gte("fecha_inicio", desde.toISOString())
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
