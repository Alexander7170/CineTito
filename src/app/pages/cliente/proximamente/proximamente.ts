import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../services/peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../../../models/pelicula.model';
import { signal } from '@angular/core';
import { ClasificacionPipe, DuracionPipe } from '../../../pipes';
import { RealtimeChannel } from '@supabase/supabase-js';
import { DatePipe } from '@angular/common';
@Component({
  imports: [ClasificacionPipe, DuracionPipe, DatePipe],
  selector: 'app-proximamente',
  styleUrl: './proximamente.scss',
  templateUrl: './proximamente.html',
})
export class Proximamente {

  private readonly peliculaS = inject(PeliculaService);
  protected peliculasProximamente = signal<PeliculaVisualizacion[]|null>(null) 
  protected isLoading = signal(false);
  private canal: RealtimeChannel|null = null


  private async cargarPeliculasProximamente(): Promise<void>{
    
    try{
      this.isLoading.set(true);
      const resultado = await this.peliculaS.getPeliculasProximamente();
      this.peliculasProximamente.set(resultado);
    }
    finally{
      this.isLoading.set(false);
    }
    
  }


  async ngOnInit(){
    this.canal = this.peliculaS.suscribirseAPeliculas(()=>this.cargarPeliculasProximamente());
    await this.cargarPeliculasProximamente();
  }


  ngOnDestroy(){
    if(this.canal){
      this.peliculaS.desuscribirse(this.canal!);
      this.canal = null;
    }
    
  }

}
