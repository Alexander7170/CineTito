// Fecha de hoy en hora local con formato "aaaa-mm-dd" (el mismo que fecha_estreno y los input type="date").
// No se usa toISOString porque convierte a UTC: despues de las 21 hs de Argentina daria el dia siguiente
export function hoyTexto(): string {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

// Con formato "aaaa-mm-dd", comparar los textos da el mismo resultado que comparar las fechas
export function isFechaEstrenoFutura(fechaEstreno: string): boolean {
    return fechaEstreno > hoyTexto();
}

// Fin de la funcion: inicio + duracion de la pelicula + 30 minutos de limpieza de la sala
export function getFechaFin(fechaInicio: Date, duracionPelicula: number): Date {
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionPelicula + 30);
    return fechaFin;
}
