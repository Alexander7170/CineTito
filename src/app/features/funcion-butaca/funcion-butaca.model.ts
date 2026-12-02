import { TipoButacaEnum } from "../butacas/butaca-tipo/tipo-butaca.enum"

export interface FuncionButacaModel{
    idButaca:string
    idFuncion:string
    letraFila:string
    numeroColumna:number
    tipo:TipoButacaEnum
    esMia:boolean
    disponible:boolean
}
