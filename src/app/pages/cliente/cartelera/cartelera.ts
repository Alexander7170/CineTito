import { Component, computed, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../features/pelicula/pelicula.service';
import { PeliculaVisualizacion } from '../../../features/pelicula/dto/pelicula-visualizacion.dto';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatFormField } from '@angular/material/select';
import { GeneroPeliculaEnum } from '../../../features/pelicula-genero/genero-pelicula.enum';
import { KeyValuePipe } from '@angular/common';
import { TarjetaPelicula } from '../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { GeneroPipe } from '../../../shared/pipes';
import { ReseniaService } from '../../../features/resenia/resenia.service';
@Component({
  imports: [TarjetaPelicula, ReactiveFormsModule, MatSelectModule, MatInput, MatFormField, KeyValuePipe, GeneroPipe],
  selector: 'app-cartelera',
  styleUrl: './cartelera.scss',
  templateUrl: './cartelera.html',
})
export class Cartelera {

  private readonly peliculaService = inject(PeliculaService);
  private readonly reseniaService = inject(ReseniaService);

  protected readonly isLoading = signal(false);
  protected readonly generos = Object.values(GeneroPeliculaEnum)

  protected textoBuscado = signal("");
  protected generosElegidos = signal<GeneroPeliculaEnum[]>([]);
  protected cartelera = signal<PeliculaVisualizacion[]|null>(null);

  protected carteleraConFiltros= computed(()=> this.filtrarPeliculas())
  private canalRealTime: RealtimeChannel|null = null
  

  protected async actualizarCartelera(){

    this.isLoading.set(true);
    const cartelera = await this.peliculaService.getCartelera();
    await this.reseniaService.asignarPromediosAPeliculas(cartelera);
    this.cartelera.set(cartelera);
    this.isLoading.set(false);

  }

  protected filtrarPeliculas():PeliculaVisualizacion[]{
    
    const cartelera = this.cartelera();
    if(!cartelera){
      return [];
    }

    const nombreAFiltrar = this.textoBuscado().toLowerCase().trim();
    const generosAFiltrar = this.generosElegidos();

    if(generosAFiltrar.length === 0){
        return cartelera.filter((p)=> p.nombre.toLowerCase().includes(nombreAFiltrar))
    }
    return cartelera.filter((p)=> p.nombre.toLowerCase().includes(nombreAFiltrar) && p.genero.some(g=>generosAFiltrar.includes(g)))

  }


  async ngOnInit(){
    await this.actualizarCartelera();
    this.canalRealTime = this.peliculaService.suscribirseAPeliculas(() =>this.actualizarCartelera());
  }

  ngOnDestroy(){
    if(this.canalRealTime){
      this.peliculaService.desuscribirse(this.canalRealTime);
      this.canalRealTime = null
    }
  }


}
