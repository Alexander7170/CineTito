import { DetalleCompraCandyModel } from "../detalle-compra-candy.model";
import { ProductoCandyModel } from "../../../../producto-candy/producto-candy.model";

export interface DetalleCompraCandyVisualizacion extends DetalleCompraCandyModel {
    producto: ProductoCandyModel
}
