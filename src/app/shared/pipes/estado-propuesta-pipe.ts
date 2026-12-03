import { Pipe, PipeTransform } from '@angular/core';
import { EstadoPropuestaEnum } from '../../features/pelicula/propuesta-pelicula/estado-propuesta.enum';

@Pipe({
  name: 'estadoPropuesta',
})
export class EstadoPropuestaPipe implements PipeTransform {

  private readonly estadosTexto: Record<EstadoPropuestaEnum,string> = {
    PENDIENTE: "En revisión",
    ACEPTADA: "Aceptada",
    RECHAZADA: "Rechazada"
  }

  transform(value: EstadoPropuestaEnum, ...args: unknown[]): string {
    return this.estadosTexto[value];
  }
}
