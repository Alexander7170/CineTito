import { EstadoButacaEnum } from "../enums/estado-butaca.enum"

export interface FuncionButacaModel {
    id_butaca:string
    id_funcion:string
    estado:EstadoButacaEnum
}

