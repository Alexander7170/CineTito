import { TipoFormatoEnum } from "../formato/tipo-formato.enum"
import { ProductoCandyModel } from "../producto-candy/producto-candy.model"

export interface CombosModel{
    id:string
    nombre:string
    precio:number
    formato:TipoFormatoEnum
    cantidadEntradas:number
    combosProductos:{producto:ProductoCandyModel, cantidad:number}[]
}