import { ButacaModel } from "./butaca.model"
import { EntradaModel } from "./entrada.model"
import { FormatoModel } from "./formato.model"

export interface FuncionButacaModel {
    id_butaca:string
    id_funcion:string
    id_estadia_compra: null|string
}

// Si entrada no es null, la butaca ya esta comprada
export interface FuncionButacaVisualizacion extends Omit<FuncionButacaModel, "id_butaca">{
    butaca: ButacaModel
    entrada: Pick<EntradaModel, "id_compra"> | null
}

// El precio y los puntos se traen a traves de funciones -> formatos
export interface FuncionButacaConPrecio extends FuncionButacaModel {
    butaca: ButacaModel
    funcion: {
        formato: Pick<FormatoModel, "precio"|"puntos">
    }
}
