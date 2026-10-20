import { Pipe, PipeTransform } from '@angular/core';
import { DiasSemanaEnum } from '../enums/dias-semana.enum';

@Pipe({
  name: 'diasSemana',
})
export class DiasSemanaPipe implements PipeTransform {

  private readonly textosDeLosDias: Record<DiasSemanaEnum, string>={
    
    LUNES: "Lunes",
    MARTES: "Martes",
    MIERCOLES: "Miercoles",
    JUEVES:"Jueves",
    VIERNES: "Viernes",
    SABADO: "Sabado",
    DOMINGO: "Domingo",
  }
  transform(value: DiasSemanaEnum, ...args: unknown[]): string {
    return this.textosDeLosDias[value];
  }
  
}


