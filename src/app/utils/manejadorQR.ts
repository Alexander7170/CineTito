import { toDataURL } from 'qrcode';

// Devuelve la imagen del QR como data URL ("data:image/png;base64,..."), se usa directo en <img [src]>
// No se guarda en ningun lado: se puede volver a generar cuando se quiera a partir del codigo
export async function generarCodigoQR(codigo: string): Promise<string> {
    return await toDataURL(codigo, { width: 256, margin: 1 });
}
