import { AccionLogEnum } from "../enums/accion-log.enum"

export interface LogModel {

    id:string
    id_usuario:string
    accion:AccionLogEnum
    detalles:string
    created_at:string
}

export interface LogCreacion extends Omit<LogModel, "id"|"created_at">{}

export interface LogVisualizacion extends Omit<LogModel,"id_usuario">{
    nombre:string
    apellido:string
}