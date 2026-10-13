import { Pipe, PipeTransform } from '@angular/core';
import { EstadoPeliculaEnum, EstadoPeliculaTextos } from '../enums/estado-pelicula.enum';

@Pipe({
  name: 'estadoPelicula',
})
export class EstadoPeliculaPipe implements PipeTransform {
  transform(value: EstadoPeliculaEnum, ...args: unknown[]): string {
    return EstadoPeliculaTextos[value];
  }
}
