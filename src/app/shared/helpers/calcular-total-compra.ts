import { CompraVisualizacion } from "../../features/flujo-compra/compra/dto/compra-visualizacion.dto";

// Total de la compra, sin importar si se pago con tarjeta o con credito: entradas + candy - descuento del cupon
export function getTotalCompra(compra: CompraVisualizacion):number{
    const totalEntradas = compra.entradas.reduce((total, e) => total + e.monto_abonado, 0);
    const totalCandy = compra.detalle_compras_candy.reduce((total, d) => total + d.importe, 0);
    const totalCombos = compra.detalle_compras_combos.reduce((total, c) => total + c.precio_unitario * c.cantidad, 0);
    return totalEntradas + totalCandy + totalCombos - compra.descuento;
}
