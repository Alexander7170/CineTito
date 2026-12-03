import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { FuncionCreacionDTO } from './dto/funcion-creacion.dto';
import { FuncionButacaService } from '../funcion-butaca/funcion-butaca.service';
import { PeliculaModel } from '../pelicula/pelicula/pelicula.model';
import { SalaService } from '../sala/sala.service';
import { FuncionSinSalaError } from '../../core/errores-propios/funcion-sin-sala.error';
import { getFechaFin, isEnPeriodoPreventa, isFechaEstrenoFutura } from '../../shared/helpers/fechas';
import { FuncionModel } from './funcion.model';
import { getFuncionDTO } from './dto/get-funcion.dto';
import { ErroresCodigosEnum } from '../../core/errores-propios/errores-codigos.enum';
import { FuncionYaCanceladaError } from '../../core/errores-propios/funcion-ya-cancelada.error';
import { FuncionYaTerminoError } from '../../core/errores-propios/funcion-ya-termino.error';

@Service()
export class FuncionService {

    private readonly tableName = "funciones";
    private readonly supabase = inject(SupabaseService).Supabase;
    private readonly table = this.supabase.from(this.tableName);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly salaService = inject(SalaService);

    public async crearFunciones(funcionDTO: FuncionCreacionDTO[]):Promise<void>{
        
        await this.asignarSalasAFunciones(funcionDTO);

        const funcionesACrear = funcionDTO.map((m)=>{
            const {fechaFinDate, ...dataCreacion} = m
            return dataCreacion
            })
            
        const {data, error} = await this.table.insert(funcionesACrear).select("id");
        
        if(error) throw new Error(error.message);
        
        const idFunciones = data.map((f) =>f.id);

        await this.funcionButacaService.crear(idFunciones);
    }



    private async asignarSalasAFunciones(funcionesCreacionDTO: FuncionCreacionDTO[]):Promise<void>{
        
        const salas = await this.salaService.getSalas();
        const funcionesModel = await this.getAll();
        
        for (const funcionCreacionDTO of funcionesCreacionDTO) {

            const funcionNuevaFechaInicio = new Date(funcionCreacionDTO.fecha_inicio)
            const funcionNuevaFechaFin = funcionCreacionDTO.fechaFinDate;

            for (const sala of salas) {
                
                let salaEstaLibreEseHorario = true;
                for (const funcionModel of funcionesModel) {
                    
                    const fechaInicioExistente = new Date(funcionModel.fechaInicio);
                    const fechaFinExistente = getFechaFin(fechaInicioExistente,funcionModel.peliculaDuracion)
                    
                    const seSolapan = funcionNuevaFechaInicio < fechaFinExistente && fechaInicioExistente < funcionNuevaFechaFin;

                    if (seSolapan && sala.numero === funcionModel.numeroSala) {
                        salaEstaLibreEseHorario = false;
                        break;
                    }
                }
                if (salaEstaLibreEseHorario) {
                    funcionCreacionDTO.id_sala = sala.id;
                    break;
                }
            }
            if (funcionCreacionDTO.id_sala === undefined) {
                throw new FuncionSinSalaError();
            }
        }
    }

    // Funciones que ya se pueden comprar, sin tope de dias:
    // - En cartelera: todas las que todavia no empezaron
    // - Proximamente con preventa: desde 7 dias antes del estreno, solo las de formatos con precio de preventa
    public async getFuncionesEnVentaPorPelicula(pelicula:PeliculaModel): Promise<FuncionModel[]>{

        let consulta = this.selectFunciones().eq("id_pelicula",pelicula.id).eq("cancelada", false);

        if(isFechaEstrenoFutura(pelicula.fecha_estreno)){

            const formatosConPreventa = pelicula.formatosDisponibles.filter(pf => pf.precio_preventa !== null).map(pf => pf.formato);
            if(!isEnPeriodoPreventa(pelicula.fecha_estreno) || formatosConPreventa.length === 0){
                return [];
            }
            consulta = consulta.in("formato", formatosConPreventa);
        }

        // Verificacion: ni funciones que ya empezaron ni anteriores al estreno (00:00 hora local de ese dia)
        const ahora = new Date();
        const desde = pelicula.fecha_estreno > ahora ? pelicula.fecha_estreno : ahora;

        const {data,error} = await consulta.gte("fecha_inicio", desde.toISOString()).order("fecha_inicio")

        if(error) throw new Error(error.message);

        const funciones = data.map(p=>this.mapearGetFuncionAModel(p));
        return funciones
    }

    public async hayLugar(idFuncion: string):Promise<boolean>{
        
        const butacasDeEsaFuncion = await this.funcionButacaService.getButacasPorFuncion(idFuncion);

        return  butacasDeEsaFuncion.some(butaca => butaca.disponible);
    }    



    // GETTER DE FUNCIONES 


    public async getAll(): Promise<FuncionModel[]>{

        const {data,error} = await this.selectFunciones().eq("cancelada", false);

        if(error){
            throw new Error(error.message);
        }
        const funciones:FuncionModel[] = data.map(p=>this.mapearGetFuncionAModel(p));
        return funciones
    }

    public async getProximas(): Promise<FuncionModel[]>{

        const {data,error} = await this.selectFunciones().eq("cancelada", false).gte("fecha_inicio", new Date().toISOString()).order("fecha_inicio");

        if(error){
            throw new Error(error.message);
        }
        const funciones = data.map(p=>this.mapearGetFuncionAModel(p))
        return funciones
    }


    public async getPorDia(dia: Date):Promise<FuncionModel[]>{
        const inicioDia = new Date(dia);
        inicioDia.setHours(0, 0, 0, 0);       // 00:00 hora argentina

        const finDia = new Date(inicioDia);
        finDia.setDate(finDia.getDate() + 1); // 00:00 del día siguiente

        const { data, error } = await this.selectFunciones().gte("fecha_inicio", inicioDia.toISOString()).lt("fecha_inicio", finDia.toISOString());

        if (error) throw error;
        
        const funciones = data.map(p=>this.mapearGetFuncionAModel(p))
        return funciones;
    }

    
    public async getPorID(id:string):Promise<FuncionModel>{

        const {data,error} = await this.selectFunciones().eq("id",id).maybeSingle()
        
        if(error) throw new Error(error.message)
        if(!data) throw new Error("No existe un id asi");
        
        const funcion = this.mapearGetFuncionAModel(data)
        return funcion

    }

    public async getPorPeli(pelicula: PeliculaModel):Promise<FuncionModel[]>{

        const {data,error} = await this.selectFunciones().eq("id_pelicula",pelicula.id)
        
        if(error)throw new Error(error.message);

        const funciones = data.map(p=>this.mapearGetFuncionAModel(p));
        return funciones;
    }


    private mapearGetFuncionAModel(getFuncion: getFuncionDTO):FuncionModel{
        
        const formatoConPreventa = getFuncion.pelicula_formatos.find(formatoConPrecioPreventa=>formatoConPrecioPreventa.tipo_formato===getFuncion.formato);
        if(!formatoConPreventa){
            throw new Error("El formato no existe");
        }
        let precioBase = getFuncion.precio_base
        if(formatoConPreventa.precio_preventa && isEnPeriodoPreventa(new Date(getFuncion.fecha_estreno))){
            precioBase = formatoConPreventa.precio_preventa
        }
        return {
            id: getFuncion.id,
            fechaInicio: new Date(getFuncion.fecha_inicio),
            formato: getFuncion.formato,
            idioma: getFuncion.idioma,
            peliculaId:getFuncion.id_pelicula,
            numeroSala: getFuncion.numero_sala,
            peliculaDuracion:getFuncion.duracion,
            precioBase: precioBase,
            puntosCanje: getFuncion.puntos_canje,
            peliculaTitulo: getFuncion.titulo
        }
    }


    private selectFunciones(){
        return this.table.select<"*, ...salas(numero_sala:numero), ...formatos(precio_base:precio, puntos_canje:puntos), ...peliculas(duracion, titulo:nombre, fecha_estreno, pelicula_formatos(tipo_formato, precio_preventa))",getFuncionDTO>(
            "*, ...salas(numero_sala:numero), ...formatos(precio_base:precio, puntos_canje:puntos), ...peliculas(duracion, titulo:nombre, fecha_estreno, pelicula_formatos(tipo_formato, precio_preventa))");
    }

    public async eliminarFuncion(idFuncion:string):Promise<string[]>{

        const {data, error} = await this.supabase.rpc("cancelar_funcion", {p_id_funcion: idFuncion});

        if(error){
            if(error.code === ErroresCodigosEnum.FUNCION_YA_CANCELADA) throw new FuncionYaCanceladaError();
            if(error.code === ErroresCodigosEnum.FUNCION_YA_TERMINO) throw new FuncionYaTerminoError();
            throw new Error(error.message);
        }

        return data as string[];
    }

}
