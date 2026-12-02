import { DetalleCompraCombosTable } from "../detalle-compra-combos.table";

export interface DetalleCompraCombosCreacion extends Omit<DetalleCompraCombosTable, "id">{

    id?:string

}
