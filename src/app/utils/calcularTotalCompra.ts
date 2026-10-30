import { CompraVisualizacion } from "../models/compra.model";

// Suma lo abonado en entradas y en productos del candy, menos el descuento del cupon
export function calcularTotalCompra(compra: CompraVisualizacion):number{
    const totalEntradas = compra.entradas.reduce((total, e) => total + e.monto_abonado, 0);
    const totalCandy = compra.detalle_compras_candy.reduce((total, d) => total + d.precio_unitario * d.cantidad, 0);
    return totalEntradas + totalCandy - compra.descuento;
}
