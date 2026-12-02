import { TipoButacaEnum } from "../butacas/butaca-tipo/tipo-butaca.enum"
import { ProductoCandyModel } from "../producto-candy/producto-candy.model"

export interface CombosModel{
    id:string
    nombre:string
    precio:number
    formato:TipoButacaEnum
    cantidadEntradas:number
    combosProductos:[{producto:ProductoCandyModel, cantidad:number}]
}