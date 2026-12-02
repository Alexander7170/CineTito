import { TipoFormatoEnum } from "../formato/tipo-formato.enum"

export interface CombosTable {
    id:string
    nombre:string
    precio:number
    formato:TipoFormatoEnum
    cantidad_entradas:number
}