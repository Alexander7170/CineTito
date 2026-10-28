import { ProductoCandyModel } from "./producto-candy.model"

export interface DetalleCompraCandyModel {

    id_compra:string
    id_producto_candy:string,
    cantidad: number
    precio_unitario:number
    puntos_abonados:number

}

export interface DetalleCompraCandyCreacion extends Omit<DetalleCompraCandyModel, "id_compra">{

    id_compra?:string

}

export interface DetalleCompraCandyVisualizacion extends DetalleCompraCandyModel {
    producto: ProductoCandyModel
}
