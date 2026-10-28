import { ButacaModel } from "./butaca.model"
import { RegistroCompraButacaModel } from "./registro-compra-butaca.model"

export interface FuncionButacaModel {
    id_butaca:string
    id_funcion:string
    id_estadia_compra: null|string
}

// Si registro_compra_butaca no es null, la butaca ya esta comprada
export interface FuncionButacaVisualizacion extends Omit<FuncionButacaModel, "id_butaca">{
    butaca: ButacaModel
    registro_compra_butaca: Pick<RegistroCompraButacaModel, "id_compra"> | null
}
