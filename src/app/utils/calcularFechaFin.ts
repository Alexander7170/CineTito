
export function getFechaFin(fechaInicio:Date, duracionPelicula:number):Date{
    const fechaFin = new Date(fechaInicio)
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionPelicula + 30);
    return fechaFin
}