import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../services/funcion.service';
import { PeliculaVisualizacion } from '../../../models/pelicula.model';
import { FuncionVisualizacion } from '../../../models/funcion.model';
import { HorarioPipe, IdiomaPipe } from '../../../pipes';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../components/cargando/cargando';

@Component({
  imports: [HorarioPipe, DatePipe, IdiomaPipe, RouterLink, Cargando],
  selector: 'app-funciones',
  styleUrl: './funciones.scss',
  templateUrl: './funciones.html',
})
export class Funciones {

  private readonly funcionService = inject(FuncionService);
  
  protected funcionesProximas = signal<FuncionVisualizacion[]|null>(null);
  protected pelicula = signal<PeliculaVisualizacion|null>(null);
  protected isLoading = signal(false);


  async ngOnInit(){    
    try{
      this.isLoading.set(true)
      this.funcionesProximas.set(await this.funcionService.getProximas());
      console.log(this.funcionesProximas()![0].pelicula);
    }
    finally{
      this.isLoading.set(false);
    }
    
  }

}
