import { Pipe, PipeTransform } from '@angular/core';
import { EstadoPeliculaEnum } from '../enums/estado-pelicula.enum';

@Pipe({
  name: 'estadoPelicula',
})
export class EstadoPeliculaPipe implements PipeTransform {
  
  private readonly EstadoPeliculaTextos: Record<EstadoPeliculaEnum, string>={
    OCULTO: "Oculto",
    EN_CARTELERA: "En cartelera",
    PROXIMAMENTE: "Proximamente"
  }

  transform(value: EstadoPeliculaEnum, ...args: unknown[]): string {
    return this.EstadoPeliculaTextos[value];
  }
}
