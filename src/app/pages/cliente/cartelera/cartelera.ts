import { Component, computed, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { PeliculaModel, PeliculaVisualizacion } from '../../../models/pelicula.model';
import { ClasificacionPipe } from '../../../pipes/clasificacion.pipe';
import { DuracionPipe } from '../../../pipes/duracion-pipe';
import { RealtimeChannel } from '@supabase/supabase-js';
import { FormBuilder } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatFormField } from '@angular/material/select';
import { GeneroPeliculaEnum, generoPeliculaTexto } from '../../../enums/genero-pelicula.enum';
import { IMAGE_CONFIG, KeyValuePipe } from '@angular/common';
@Component({
  imports: [ClasificacionPipe, DuracionPipe, ReactiveFormsModule, MatSelectModule, MatInput, MatFormField, KeyValuePipe],
  selector: 'app-cartelera',
  styleUrl: './cartelera.scss',
  templateUrl: './cartelera.html',
})
export class Cartelera {

  private readonly peliculaS = inject(PeliculaService);
  
  private readonly isLoading = signal(false);
  protected readonly generos = generoPeliculaTexto

  protected cartelera = signal<PeliculaVisualizacion[]|null>(null);
  protected carteleraConFiltros= computed(()=> this.filtrarPeliculas())
  private canalRealTime: RealtimeChannel|null = null
  
  private fb = inject(FormBuilder);
  protected formFiltros = this.fb.group(
    {
      nombre:[""],
      genero: [[] as GeneroPeliculaEnum[]]
    })
  private formValues = toSignal(this.formFiltros.valueChanges, { initialValue: this.formFiltros.value});
  
  protected async actualizarCartelera(){
    this.isLoading.set(true);
    this.cartelera.set(await this.peliculaS.getCartelera())
    this.isLoading.set(false);
  }

  protected filtrarPeliculas():PeliculaVisualizacion[]{
    console.log("HOLA")
    const cartelera = this.cartelera();
    if(!cartelera){
      return [];
    }

    const nombreAFiltrar = (this.formValues().nombre!).toLowerCase().trim();
    const generosAFiltrar = (this.formValues().genero!);
    if(generosAFiltrar.length === 0){
        return cartelera.filter((pelicula)=> pelicula.nombre.toLowerCase().includes(nombreAFiltrar))
    }
    return cartelera.filter((pelicula)=> pelicula.nombre.toLowerCase().includes(nombreAFiltrar) && pelicula.genero.some(g=>generosAFiltrar.includes(g)))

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
