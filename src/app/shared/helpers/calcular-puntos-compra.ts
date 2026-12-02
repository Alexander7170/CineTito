import { CompraVisualizacion } from "../../features/flujo-compra/compra/dto/compra-visualizacion.dto";

// Suma los puntos gastados en entradas canjeadas y en productos del candy canjeados
export function getPuntosCompra(compra: CompraVisualizacion):number{
    const puntosEntradas = compra.entradas.reduce((total, e) => total + e.puntos_abonados, 0);
    const puntosCandy = compra.canjes_candy.reduce((total, c) => total + c.valor_punto_unitario * c.cantidad, 0);
    return puntosEntradas + puntosCandy;
}
