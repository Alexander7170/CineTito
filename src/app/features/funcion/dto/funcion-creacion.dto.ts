import { FuncionTabla } from "../funcion.tabla";

export interface FuncionCreacionDTO extends Omit<FuncionTabla,"id"|"id_sala"|"fecha_inicio"|"cancelada">{
    id_sala?:string
    fecha_inicio:string
    fechaFinDate: Date
}
