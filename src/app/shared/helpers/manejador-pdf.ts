import { jsPDF } from 'jspdf';
import { CompraVisualizacion } from '../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { generarCodigoQR } from './manejador-qr';
import { HorarioPipe, IdiomaPipe } from '../pipes';
import { getPuntosCompra } from './calcular-puntos-compra';

// Arma el PDF de la compra (QR, codigo y datos) y lo descarga en la PC del usuario
// Las medidas estan en milimetros, la hoja es A4 (210 x 297)
export async function descargarPDFCompra(compra: CompraVisualizacion, total: number): Promise<void> {

    // Todas las entradas de una compra son de la misma funcion
    const funcion = compra.entradas[0].funcion_butaca.funcion;
    const pdf = new jsPDF();
    const centro = 105;
    // "y" es la altura por donde se va escribiendo, baja con cada linea
    let y = 20;
    // Baja la altura y, si ya no entra en la hoja (297mm), sigue en una hoja nueva
    const bajar = (mm: number) => {
        y += mm;
        if(y > 280){
            pdf.addPage();
            y = 20;
        }
    };

    pdf.setFontSize(20);
    pdf.text("Compra de entradas", centro, y, { align: "center" });

    y += 8;
    pdf.addImage(await generarCodigoQR(compra.codigo), "PNG", centro - 30, y, 60, 60);

    y += 70;
    pdf.setFontSize(12);
    pdf.text("Código de la compra", centro, y, { align: "center" });
    y += 10;
    pdf.setFontSize(24);
    pdf.text(compra.codigo, centro, y, { align: "center" });
    y += 8;
    pdf.setFontSize(10);
    pdf.text("Presentá el QR o el código en la entrada y en el candy.", centro, y, { align: "center" });

    y += 15;
    pdf.setFontSize(16);
    pdf.text(funcion.pelicula.nombre, 20, y);
    pdf.setFontSize(12);
    y += 8;
    pdf.text(`Fecha hoy: ${new Date().toLocaleDateString("es-AR")}`, 20, y);
    y += 7;
    pdf.text(`Fecha Inicio Funcion: ${new Date(funcion.fecha_inicio).toLocaleDateString("es-AR")}`, 20, y);
    y += 7;
    pdf.text(`Horario: ${new HorarioPipe().transform(funcion.fecha_inicio, funcion.pelicula.duracion)}`, 20, y);
    y += 7;
    pdf.text(`Sala: ${funcion.numero}`, 20, y);
    y += 7;
    pdf.text(`Formato: ${funcion.formato} - ${new IdiomaPipe().transform(funcion.idioma)}`, 20, y);

    bajar(12);
    pdf.setFontSize(14);
    pdf.text("Entradas", 20, y);
    pdf.setFontSize(12);
    for(const entrada of compra.entradas){
        const butaca = entrada.funcion_butaca.butaca;
        bajar(7);
        pdf.text(`Butaca ${butaca.letra_fila}${butaca.numero_columna}${butaca.tipo === "VIP" ? " (VIP)" : ""}`, 20, y);
        pdf.text(entrada.puntos_abonados > 0 ? `${entrada.puntos_abonados} pts` : `$ ${entrada.monto_abonado}`, 190, y, { align: "right" });
    }

    if(compra.detalle_compras_candy.length > 0 || compra.canjes_candy.length > 0){
        bajar(12);
        pdf.setFontSize(14);
        pdf.text("Candy", 20, y);
        pdf.setFontSize(12);
        for(const detalle of compra.detalle_compras_candy){
            bajar(7);
            pdf.text(`${detalle.producto.nombre} x${detalle.cantidad}`, 20, y);
            pdf.text(`$ ${detalle.importe}`, 190, y, { align: "right" });
        }
        for(const canje of compra.canjes_candy){
            bajar(7);
            pdf.text(`${canje.producto.nombre} x${canje.cantidad}`, 20, y);
            pdf.text(`${canje.valor_punto_unitario * canje.cantidad} pts`, 190, y, { align: "right" });
        }
    }

    if(compra.detalle_compras_combos.length > 0){
        bajar(12);
        pdf.setFontSize(14);
        pdf.text("Combos", 20, y);
        pdf.setFontSize(12);
        for(const detalleCombo of compra.detalle_compras_combos){
            bajar(7);
            pdf.text(`${detalleCombo.combo.nombre} x${detalleCombo.cantidad}`, 20, y);
            pdf.text(`$ ${detalleCombo.precio_unitario * detalleCombo.cantidad}`, 190, y, { align: "right" });
        }
    }

    bajar(5);
    pdf.line(20, y, 190, y);
    bajar(8);
    pdf.setFontSize(14);
    pdf.text(`Total: $ ${total}`, 190, y, { align: "right" });
    const totalPuntos = getPuntosCompra(compra);
    if(totalPuntos > 0){
        bajar(8);
        pdf.text(`Total puntos: ${totalPuntos} pts`, 190, y, { align: "right" });
    }

    pdf.save(`compra-${compra.codigo}.pdf`);
}

// Arma el PDF del informe de facturacion de un dia y lo descarga
export function descargarPDFInforme(fecha: Date, entradasVendidas: number, totalEntradas: number,
    totalCandy: number, totalCombos: number, totalDescuentos: number, totalFacturado: number, totalCanceladas: number, totalCredito: number): void {

    const pdf = new jsPDF();
    const centro = 105;
    const fechaTexto = fecha.toLocaleDateString("es-AR");
    let y = 20;

    pdf.setFontSize(20);
    pdf.text("Informe de facturación", centro, y, { align: "center" });
    y += 8;
    pdf.setFontSize(14);
    pdf.text(fechaTexto, centro, y, { align: "center" });

    y += 15;
    pdf.setFontSize(12);
    pdf.text("Entradas vendidas", 20, y);
    pdf.text(`${entradasVendidas}`, 190, y, { align: "right" });

    y += 15;
    pdf.setFontSize(14);
    pdf.text("Desglose de la facturación", 20, y);
    pdf.setFontSize(12);
    y += 8;
    pdf.text("Entradas", 20, y);
    pdf.text(`$ ${totalEntradas}`, 190, y, { align: "right" });
    y += 7;
    pdf.text("Candy", 20, y);
    pdf.text(`$ ${totalCandy}`, 190, y, { align: "right" });
    y += 7;
    pdf.text("Combos", 20, y);
    pdf.text(`$ ${totalCombos}`, 190, y, { align: "right" });
    y += 7;
    pdf.text("Descuentos (cupones)", 20, y);
    pdf.text(`- $ ${totalDescuentos}`, 190, y, { align: "right" });

    y += 5;
    pdf.line(20, y, 190, y);
    y += 8;
    pdf.text("Total facturado", 20, y);
    pdf.text(`$ ${totalFacturado}`, 190, y, { align: "right" });
    y += 7;
    pdf.text("Compras canceladas (quedó como crédito)", 20, y);
    pdf.text(`$ ${totalCanceladas}`, 190, y, { align: "right" });
    y += 7;
    pdf.text("Pagado con crédito", 20, y);
    pdf.text(`- $ ${totalCredito}`, 190, y, { align: "right" });

    y += 5;
    pdf.line(20, y, 190, y);
    y += 8;
    pdf.setFontSize(14);
    pdf.text("Plata ingresada", 20, y);
    pdf.text(`$ ${totalFacturado + totalCanceladas - totalCredito}`, 190, y, { align: "right" });

    pdf.save(`informe-${fechaTexto.replaceAll("/", "-")}.pdf`);
}
