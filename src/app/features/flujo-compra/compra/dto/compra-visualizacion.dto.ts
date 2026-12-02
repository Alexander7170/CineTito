import { CompraModel } from "../compra.model";
import { ClienteModelVisualizacion } from "../../../gestion-usuarios/cliente/dto/cliente-model-visualizacion.dto";
import { EntradaVisualizacion } from "../../entrada/dto/entrada-visualizacion.dto";
import { DetalleCompraCandyVisualizacion } from "../../sector-candy/detalle-compra-candy/dto/detalle-compra-candy-visualizacion.dto";
import { CanjeCandyVisualizacion } from "../../sector-candy/canje-candy/dto/canje-candy-visualizacion.dto";
import { DetalleCompraCombosTable } from "../../detalle-compra-combos/detalle-compra-combos.table";

export interface CompraVisualizacion extends CompraModel {
    // null si la compra la hizo un anonimo
    cliente?: ClienteModelVisualizacion | null
    entradas: EntradaVisualizacion[]
    detalle_compras_candy: DetalleCompraCandyVisualizacion[]
    canjes_candy: CanjeCandyVisualizacion[]
    detalle_compras_combos: (DetalleCompraCombosTable & { combo: { nombre: string } })[]
}
