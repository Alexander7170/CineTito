import { CompraTabla } from "../compra.tabla";

export interface InsertCompraDTO extends Omit<CompraTabla, "id"|"estado_compra"|"created_at">{

}