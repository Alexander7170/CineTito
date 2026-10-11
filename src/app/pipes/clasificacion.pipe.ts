import { Pipe, PipeTransform } from '@angular/core';
import { ClasificacionPeliculasEnum } from '../enums/clasificacion-peliculas.enum';
import { clasificacionPeliculaTextos } from '../enums/clasificacion-peliculas.enum';
@Pipe({
  name: 'clasificacionPipe',
})
export class ClasificacionPipe implements PipeTransform {
  transform(value: ClasificacionPeliculasEnum, ...args: unknown[]): string {
    return clasificacionPeliculaTextos[value];
  }
}
