import { ButacaModel } from "./butaca.model"
import { FuncionVisualizacion } from "./funcion.model"

export interface RegistroCompraButacaModel {
    id_butaca: string
    id_funcion: string
    id_compra: string
    monto_abonado: number
    puntos_abonados:number
}

export interface RegistroCompraCreacion extends Omit<RegistroCompraButacaModel, "id_compra">  {
    id_compra?:string
}

// La butaca y la funcion se traen a traves de funcion_butacas (registro_compra_butaca no tiene FK directa a esas tablas)
export interface RegistroCompraButacaVisualizacion extends RegistroCompraButacaModel {
    funcion_butaca: {
        butaca: ButacaModel
        funcion: FuncionVisualizacion
    }
}
