import { Component, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { PeliculaModel } from '../../../models/pelicula.model';
import { ClasificacionPipe } from '../../../pipes/clasificacion.pipe';
import { DuracionPipe } from '../../../pipes/duracion-pipe';
import { RealtimeChannel } from '@supabase/supabase-js';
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
  private canalRealTime: RealtimeChannel|null = null

  protected async actualizarCartelera(){
    this.isLoading.set(true);
    this.cartelera.set(await this.peliculaS.getCartelera())
    this.isLoading.set(false);
  }

  async ngOnInit(){
    await this.actualizarCartelera();
    this.canalRealTime = this.peliculaS.suscribirseAPeliculas(() =>this.actualizarCartelera());
  }
  ngOnDestroy(){
    if(this.canalRealTime){
      this.peliculaS.desuscribirse(this.canalRealTime);
      this.canalRealTime = null
    }
    
  }


}
