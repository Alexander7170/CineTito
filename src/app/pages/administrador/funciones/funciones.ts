import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { FuncionModel } from '../../../features/funcion/funcion.model';

@Component({
  imports: [HorarioPipe, DatePipe, IdiomaPipe, RouterLink, Cargando],
  selector: 'app-funciones',
  styleUrl: './funciones.scss',
  templateUrl: './funciones.html',
})
export class Funciones {

  private readonly funcionService = inject(FuncionService);
  
  protected funcionesProximas = signal<FuncionModel[]|null>(null);
  protected pelicula = signal<PeliculaModel|null>(null);
  protected isLoading = signal(false);


  async ngOnInit(){    
    try{
      this.isLoading.set(true)
      this.funcionesProximas.set(await this.funcionService.getProximas());
    }
    finally{
      this.isLoading.set(false);
    }
    
  }

}
