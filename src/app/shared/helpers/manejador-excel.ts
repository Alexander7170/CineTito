// Libreria SheetJS (paquete "xlsx"): genera archivos .xlsx en el navegador, sin backend.
// Instalacion: npm i https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
// Se instala desde el CDN oficial y no con "npm i xlsx" porque la version publicada en npm
// quedo abandonada en la 0.18.5 y tiene vulnerabilidades conocidas.
import * as XLSX from 'xlsx';

// Arma el Excel del informe de facturacion de un dia y lo descarga
export function descargarExcelInforme(fecha: Date, entradasVendidas: number, totalEntradas: number,
    totalCandy: number, totalCombos: number, totalDescuentos: number, totalFacturado: number, totalCanceladas: number, totalCredito: number): void {

    const fechaTexto = fecha.toLocaleDateString("es-AR");

    // Cada array es una fila y cada elemento una celda.
    // Los montos van como numero (no texto con "$") para que en Excel se puedan sumar;
    // el descuento va negativo asi Entradas + Candy + Descuentos da el total, y el credito tambien
    // asi Total facturado + Pagado con credito da la plata ingresada
    const filas = [
        ["Fecha informe", fechaTexto],
        ["Entradas vendidas", entradasVendidas],
        ["Total Entradas", totalEntradas],
        ["Total Candy", totalCandy],
        ["Total Combos", totalCombos],
        ["Descuentos (cupones)", -totalDescuentos],
        ["Total facturado", totalFacturado],
        ["Compras canceladas (quedó como crédito)", totalCanceladas],
        ["Pagado con crédito", -totalCredito],
        ["Plata ingresada", totalFacturado + totalCanceladas - totalCredito],
    ];

    const hoja = XLSX.utils.aoa_to_sheet(filas);
    // Ancho de las columnas (en caracteres) para que no se corten los textos
    hoja["!cols"] = [{ wch: 40 }, { wch: 15 }];

    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Informe");
    XLSX.writeFile(libro, `informe-${fechaTexto.replaceAll("/", "-")}.xlsx`);
}
