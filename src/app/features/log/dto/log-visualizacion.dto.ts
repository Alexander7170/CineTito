import { LogModel } from "../log.model";

export interface LogVisualizacion extends Omit<LogModel,"id_usuario">{
    nombre:string
    apellido:string
}
