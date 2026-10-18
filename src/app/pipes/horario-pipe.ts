import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'horario',
})
export class HorarioPipe implements PipeTransform {
  transform(horarioInicio: string, duracionPelicula:number): string {

  // 1. Convertir el string de Supabase (UTC) a Date: JS lo pasa a la hora local solo
    const inicio = new Date(horarioInicio);

  // 2. Calcular el fin: getTime() da milisegundos, entonces minutos * 60.000
    const fin = new Date(inicio.getTime() + duracionPelicula * 60_000);

  // 3. Formatear los dos como "HH:mm" y devolver el texto
    const formato: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hourCycle:'h23'};
    return `${inicio.toLocaleTimeString('es-AR', formato)} - ${fin.toLocaleTimeString('es-AR', formato)}`;
  }

}
