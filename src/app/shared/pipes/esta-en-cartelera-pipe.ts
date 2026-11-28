import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estaEnCartelera',
})
export class EstaEnCarteleraPipe implements PipeTransform {
  transform(value: boolean, ...args: unknown[]): string {
    return value?"Sí": "No";
  }
}
