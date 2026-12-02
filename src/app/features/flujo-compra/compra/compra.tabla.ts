import { EstadoCompraEnum } from "./estado-compra.enum";
import { TipoCuponesEnum } from "../../gestion-cupones/cupon/tipo-cupones.enum";
export interface CompraTabla {

    id:string,
    id_cliente:string|null,
    created_at:string,
    codigo:string,
    estado_compra:EstadoCompraEnum
    tipo_cupon:TipoCuponesEnum|null
    descuento:number
    credito_usado:number
}
