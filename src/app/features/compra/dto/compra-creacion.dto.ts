import { CompraTabla } from "../compra.tabla";

export interface CompraCreacion extends Omit<CompraTabla, "id"|"created_at"|"estado_compra">{

}
