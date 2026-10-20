import { IdiomaEnum } from "../enums/idioma.enum"
import { TipoFormatoEnum } from "../enums/tipo-formato.enum"
import { PeliculaVisualizacion } from "./pelicula.model"

export interface FuncionModel {

    id: string
    id_sala:string
    id_pelicula:string
    formato:TipoFormatoEnum
    idioma:IdiomaEnum
    fecha_inicio: string
}


export interface FuncionCreacionDTO extends Omit<FuncionModel,"id"|"id_sala"|"fecha_inicio">{
    id_sala?:string
    fecha_inicio:string
    fechaFinDate: Date
}

export interface FuncionVisualizacion extends Omit<FuncionModel, "id_sala"|"id_pelicula">{
    numero:number,
    pelicula:PeliculaVisualizacion,
}