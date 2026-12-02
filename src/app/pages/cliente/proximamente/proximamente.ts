import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { TarjetaPelicula } from '../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { Cargando } from '../../../shared/components/cargando/cargando';
@Component({
  imports: [TarjetaPelicula, Cargando],
  selector: 'app-proximamente',
  styleUrl: './proximamente.scss',
  templateUrl: './proximamente.html',
})
export class Proximamente {

  private readonly peliculaS = inject(PeliculaService);
  protected peliculasProximamente = signal<PeliculaModel[]|null>(null) 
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
