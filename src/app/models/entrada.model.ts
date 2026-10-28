import { ButacaModel } from "./butaca.model"
import { FuncionVisualizacion } from "./funcion.model"

export interface EntradaModel {
    id_butaca: string
    id_funcion: string
    id_compra: string
    monto_abonado: number
    puntos_abonados:number
}

export interface EntradaCreacion extends Omit<EntradaModel, "id_compra">  {
    id_compra?:string
}

// La butaca y la funcion se traen a traves de funcion_butacas (entradas no tiene FK directa a esas tablas)
export interface EntradaVisualizacion extends EntradaModel {
    funcion_butaca: {
        butaca: ButacaModel
        funcion: FuncionVisualizacion
    }
}
