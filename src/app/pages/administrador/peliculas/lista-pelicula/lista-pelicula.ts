import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { signal } from '@angular/core';
import { PeliculaVisualizacion } from '../../../../models/pelicula.model';
import { ClasificacionPipe, DuracionPipe, SinopsisPipe, GeneroPipe, IdiomaPipe, EstaEnCarteleraPipe} from '../../../../pipes';
import { DatePipe } from '@angular/common';
@Component({
  imports: [DuracionPipe,ClasificacionPipe, DatePipe, SinopsisPipe, GeneroPipe,IdiomaPipe, EstaEnCarteleraPipe],
  selector: 'app-lista-pelicula',
  styleUrl: './lista-pelicula.scss',
  templateUrl: './lista-pelicula.html',
})
export class ListaPelicula {
  protected isLoading = signal(false);
  private readonly peliculaS = inject(PeliculaService);
  protected peliculas = signal<PeliculaVisualizacion[]|null>(null); 

  async ngOnInit(){
    this.isLoading.set(true);
    const data = await this.peliculaS.getPelis();
    this.peliculas.set(data);
    this.isLoading.set(false);
  }

}
