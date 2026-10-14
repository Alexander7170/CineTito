import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { signal } from '@angular/core';
import { PeliculaVisualizacion } from '../../../models/pelicula.model';
import { ClasificacionPipe, DuracionPipe, SinopsisPipe, GeneroPipe, IdiomaPipe, EstadoPeliculaPipe} from '../../../pipes';
import { DatePipe } from '@angular/common';
import { RealtimeChannel } from '@supabase/supabase-js';
import { RouterLink } from '@angular/router';
@Component({
  imports: [DuracionPipe,ClasificacionPipe, DatePipe, SinopsisPipe, GeneroPipe,IdiomaPipe, RouterLink, EstadoPeliculaPipe],
  selector: 'app-peliculas',
  styleUrl: './peliculas.scss',
  templateUrl: './peliculas.html',
})
export class Peliculas {
  protected isLoading = signal(false);
  private readonly peliculaService = inject(PeliculaService);
  protected peliculas = signal<PeliculaVisualizacion[]|null>(null); 
  protected canalRealTime:RealtimeChannel| null = null

  async ngOnInit(){
    this.isLoading.set(true);
    this.canalRealTime = this.peliculaService.suscribirseAPeliculas(()=>this.actualizarPeliculas());
    await this.actualizarPeliculas();
    this.isLoading.set(false);
  }

  ngOnDestroy(){
    if(this.canalRealTime){
      this.peliculaService.desuscribirse(this.canalRealTime);
      this.canalRealTime = null;
    }  
  }

  protected async actualizarPeliculas ():Promise<void>{
    this.peliculas.set(await this.peliculaService.getPelis());
  }
  protected async actualizarEstadoPeliculaSeleccionada(idPelicula:string, estadoPelicula: boolean){
    await this.peliculaService.actualizarActividad(idPelicula, estadoPelicula);
    await this.actualizarPeliculas();
  }

}
