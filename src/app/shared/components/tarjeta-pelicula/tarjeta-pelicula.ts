import { Component, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ClasificacionPipe, GeneroPipe } from '../../pipes';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';


@Component({
  imports: [ClasificacionPipe, DatePipe, DecimalPipe, GeneroPipe],
  selector: 'app-tarjeta-pelicula',
  styleUrl: './tarjeta-pelicula.scss',
  templateUrl: './tarjeta-pelicula.html',
})
export class TarjetaPelicula {
  public pelicula = input.required<PeliculaModel>();
  protected girada = signal(false);
}
