import { Pipe, PipeTransform } from '@angular/core';
import { ClasificacionPeliculasEnum } from '../../features/pelicula/pelicula/clasificacion-peliculas.enum';
@Pipe({
  name: 'clasificacion',
})
export class ClasificacionPipe implements PipeTransform {

  private readonly clasificacionPeliculaTextos: Record<ClasificacionPeliculasEnum,string> ={
    SIN_RESTRICCION: "APT",
    MAYORES_DE_13: "+13",
    MAYORES_DE_18: "+18"
  }

  transform(value: ClasificacionPeliculasEnum, ...args: unknown[]): string {
    return this.clasificacionPeliculaTextos[value];
  }
}
