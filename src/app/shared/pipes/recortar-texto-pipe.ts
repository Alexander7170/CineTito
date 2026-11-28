import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'recortarTexto',
})
export class RecortarTextoPipe implements PipeTransform {
  transform(texto: string, maxCaracteres: number): string {
    if (texto.length <= maxCaracteres) {
      return texto;
    }
    return texto.slice(0, maxCaracteres).concat('...');
  }
}
