import { PeliculaModel } from "../../features/pelicula/pelicula/pelicula.model";

// Fecha de hoy en hora local con formato "aaaa-mm-dd" (el mismo que fecha_estreno y los input type="date").
// No se usa toISOString porque convierte a UTC: despues de las 21 hs de Argentina daria el dia siguiente
// diasASumar: para obtener dias futuros con el mismo formato (ej: hoyTexto(7) = dentro de una semana)
export function hoyTexto(diasASumar = 0): string {
    const hoy = new Date();
    hoy.setDate(hoy.getDate() + diasASumar);
    return convertirFechaATexto(hoy);
}

// Con formato "aaaa-mm-dd", comparar los textos da el mismo resultado que comparar las fechas
export function isFechaEstrenoFutura(fechaEstreno: Date): boolean {
    return fechaEstreno > new Date();
}

export function isEnPeriodoPreventa(fechaEstreno: Date): boolean {
    const enSieteDias = new Date()
    enSieteDias.setDate(enSieteDias.getDate()+7)
    return isFechaEstrenoFutura(fechaEstreno) && fechaEstreno <= enSieteDias;
}

// Preventa no se guarda: es estar en el periodo y que al menos un formato tenga precio de preventa.
// Sigue siendo Proximamente (todavia no se estreno), pero ya se pueden comprar entradas
export function isPeliculaEnPreventa(pelicula: PeliculaModel): boolean {
    return isEnPeriodoPreventa(pelicula.fecha_estreno) && tienePreventa(pelicula);
}

// Se sabe desde que se crea la pelicula, sin importar la fecha: si ningun formato tiene precio de preventa, no tiene
export function tienePreventa(pelicula: PeliculaModel): boolean {
    return pelicula.formatosDisponibles.some(pf => pf.precio_preventa !== null);
}

export function convertirFechaATexto(fecha:Date):string{
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

}

// Fin de la funcion: inicio + duracion de la pelicula + 30 minutos de limpieza de la sala
export function getFechaFin(fechaInicio: Date, duracionPelicula: number): Date {
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionPelicula + 30);
    return fechaFin;
}
