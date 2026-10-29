import { ProductoCandyModel } from "./producto-candy.model"

export interface CanjeCandyModel {

    id_compra:string,
    id_producto:string,
    cantidad:number,
    valor_punto_unitario:number,

}

export interface canjeCandyCreacion extends Omit<CanjeCandyModel, "id_compra">{
    id_compra?:string
}

export interface CanjeCandyVisualizacion extends CanjeCandyModel {
    producto: ProductoCandyModel
}
