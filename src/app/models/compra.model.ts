import { EstadoCompraEnum } from "../enums/estado-compra.enum";
import { TipoCuponesEnum } from "../enums/tipo-cupones.enum";
import { ClienteModel, ClienteModelVisualizacion } from "./usuarios/cliente.model";
import { EntradaVisualizacion } from "./entrada.model";
import { DetalleCompraCandyVisualizacion } from "./detalle-compra-candy.model";
import { CanjeCandyVisualizacion } from "./canje-candy.model";

export interface CompraModel {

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

export interface CompraCreacion extends Omit<CompraModel, "id"|"created_at"|"estado_compra">{

}

export interface CompraConCliente extends Omit<CompraModel, "id">{

    cliente: ClienteModel

}

export interface CompraVisualizacion extends CompraModel {
    // null si la compra la hizo un anonimo
    cliente?: ClienteModelVisualizacion | null
    entradas: EntradaVisualizacion[]
    detalle_compras_candy: DetalleCompraCandyVisualizacion[]
    canjes_candy: CanjeCandyVisualizacion[]
}