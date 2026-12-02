import { DetalleCompraCandyTabla } from "../detalle-compra-candy.tabla";

export interface DetalleCompraCandyCreacion extends Omit<DetalleCompraCandyTabla, "id_compra">{

    id_compra?:string

}
