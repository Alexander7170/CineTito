import { EstadoCompraEnum } from "./estado-compra.enum";
import { TipoCuponesEnum } from "../cupon/tipo-cupones.enum";

export interface CompraTabla {

    id:string,
    id_cliente:string|null,
    created_at:string,
    codigo:string,
    estado_compra:EstadoCompraEnum
    // Cupon usado en la compra y cuanta plata desconto (0 si no uso ninguno)
    tipo_cupon:TipoCuponesEnum|null
    descuento:number
    credito_usado:number
}
