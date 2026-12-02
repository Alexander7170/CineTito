import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'horario',
})
export class HorarioPipe implements PipeTransform {
  transform(horarioInicio: string | Date, duracionPelicula:number): string {

    const inicio = new Date(horarioInicio);
    const fin = new Date(inicio.getTime() + duracionPelicula * 60_000);

    const formato: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hourCycle:'h23'};
    return `${inicio.toLocaleTimeString('es-AR', formato)} - ${fin.toLocaleTimeString('es-AR', formato)}`;
  }

}
