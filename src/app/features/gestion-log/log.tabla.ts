import { AccionLogEnum } from "./accion-log.enum";

export interface LogTabla {

    id:string
    id_usuario:string
    accion:AccionLogEnum
    detalles:string
    created_at:string
}
