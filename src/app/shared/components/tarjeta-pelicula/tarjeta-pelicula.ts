import { Component, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { PeliculaVisualizacion } from '../../../features/pelicula/dto/pelicula-visualizacion.dto';
import { ClasificacionPipe, DuracionPipe, GeneroPipe } from '../../pipes';
import { RouterLink } from '@angular/router';
import { isPeliculaEnPreventa, tienePreventa } from '../../helpers/fechas';


@Component({
  imports: [ClasificacionPipe, DuracionPipe, DatePipe, DecimalPipe, RouterLink, GeneroPipe],
  selector: 'app-tarjeta-pelicula',
  styleUrl: './tarjeta-pelicula.scss',
  templateUrl: './tarjeta-pelicula.html',
})
export class TarjetaPelicula {
  public pelicula = input.required<PeliculaVisualizacion>();
  // En proximamente se muestra la fecha de estreno, en cartelera no
  public mostrarEstreno = input(false);
  // Texto de cada genero (ej: TERROR -> "Terror"), para mostrarlos en la tarjeta
  protected readonly isPeliculaEnPreventa = isPeliculaEnPreventa;
  protected readonly tienePreventa = tienePreventa;
}
