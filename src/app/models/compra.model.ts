import { EstadoCompraEnum } from "../enums/estado-compra.enum";
import { ClienteModel } from "./usuarios/cliente.model";
import { RegistroCompraButacaVisualizacion } from "./registro-compra-butaca.model";
import { DetalleCompraCandyVisualizacion } from "./detalle-compra-candy.model";

export interface CompraModel {

    id:string,
    id_cliente:string|null,
    created_at:string,
    codigo:string,
    estado_compra:EstadoCompraEnum

}

export interface CompraCreacion extends Omit<CompraModel, "id"|"created_at"|"estado_compra">{

}

export interface CompraConCliente extends Omit<CompraModel, "id">{

    cliente: ClienteModel

}

export interface CompraVisualizacion extends CompraModel {
    registro_compra_butaca: RegistroCompraButacaVisualizacion[]
    detalle_compras_candy: DetalleCompraCandyVisualizacion[]
}