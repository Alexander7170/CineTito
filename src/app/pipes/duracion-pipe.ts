import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duracion',
})
export class DuracionPipe implements PipeTransform {
  transform(value: number, ...args: unknown[]): string {
    let horas = 0
    let textoHoras = "";
    let textoMinutos = "";
    while(value >= 60){
      horas+=1;
      value -= 60;
    }
    if(horas != 0){
      textoHoras = `${horas}h`
    }
    if(value != 0){
      textoMinutos = `${value}m`
    }
    
    return `${textoHoras}  ${textoMinutos}`;
  }
}
