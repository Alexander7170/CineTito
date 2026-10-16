import { Component, computed, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../../../models/pelicula.model';
import { ClasificacionPipe } from '../../../pipes/clasificacion.pipe';
import { DuracionPipe } from '../../../pipes/duracion-pipe';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatFormField } from '@angular/material/select';
import { GeneroPeliculaEnum, generoPeliculaTexto } from '../../../enums/genero-pelicula.enum';
import { KeyValuePipe } from '@angular/common';
@Component({
  imports: [ClasificacionPipe, DuracionPipe, ReactiveFormsModule, MatSelectModule, MatInput, MatFormField, KeyValuePipe],
  selector: 'app-cartelera',
  styleUrl: './cartelera.scss',
  templateUrl: './cartelera.html',
})
export class Cartelera {

  private readonly peliculaService = inject(PeliculaService);
  
  protected readonly isLoading = signal(false);
  protected readonly generos = generoPeliculaTexto

  protected textoBuscado = signal("");
  protected generosElegidos = signal<GeneroPeliculaEnum[]>([]);
  protected cartelera = signal<PeliculaVisualizacion[]|null>(null);

  protected carteleraConFiltros= computed(()=> this.filtrarPeliculas())

  private canalRealTime: RealtimeChannel|null = null
  

  protected async actualizarCartelera(){

    this.isLoading.set(true);
    try{
      this.cartelera.set(await this.peliculaService.getCartelera())
    }
    finally{
      this.isLoading.set(false);
    }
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
