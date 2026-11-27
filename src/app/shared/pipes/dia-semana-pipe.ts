import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'diaSemana',
})
export class DiaSemanaPipe implements PipeTransform {

  // El indice coincide con Date.getDay(): 0 = domingo, 1 = lunes, ..., 6 = sabado
  private readonly diasSemanaTexto = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  transform(value: Date, ...args: unknown[]): string {
    return this.diasSemanaTexto[value.getDay()];
  }
}
