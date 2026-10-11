import { Component, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { PeliculaModel } from '../../../models/pelicula.model';
import { ClasificacionPipe } from '../../../pipes/clasificacion.pipe';
import { DuracionPipe } from '../../../pipes/duracion-pipe';
@Component({
  imports: [ClasificacionPipe, DuracionPipe],
  selector: 'app-cartelera',
  styleUrl: './cartelera.scss',
  templateUrl: './cartelera.html',
})
export class Cartelera {

  private readonly peliculaS = inject(PeliculaService);
  private readonly isLoading = signal(false);
  protected cartelera = signal<PeliculaModel[]|null>(null);

  protected async getCartelera():Promise<PeliculaModel[]|null>{
    this.isLoading.set(true);
    const cartelera = await this.peliculaS.getCartelera();
    this.isLoading.set(false);
    return cartelera;
  }

  public async ngOnInit(){
    this.cartelera.set(await this.getCartelera())
  }
}
