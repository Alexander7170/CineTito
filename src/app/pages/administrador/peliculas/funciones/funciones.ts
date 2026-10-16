import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../../services/funcion.service';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { IdiomaEnum } from '../../../../enums/idioma.enum';
import { ActivatedRoute } from '@angular/router';
import { PeliculaVisualizacion } from '../../../../models/pelicula.model';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';

@Component({
  imports: [],
  selector: 'app-funciones',
  styleUrl: './funciones.scss',
  templateUrl: './funciones.html',
})
export class Funciones {

  private readonly route = inject(ActivatedRoute);
  private readonly funcionService = inject(FuncionService);
  private readonly peliculaService = inject(PeliculaService);

  private pelicula = signal<PeliculaVisualizacion|null>(null);
  protected isLoading = signal(false);

  async ngOnInit(){
    
    const idPelicula = this.route.snapshot.paramMap.get('id');
    if(!idPelicula){
      throw new Error("El id de la pelicula no puede ser null");
    }
    try{
      this.isLoading.set(true)
      this.pelicula.set(await this.peliculaService.getPorID(idPelicula));
    }
    finally{
      this.isLoading.set(false);
    }
    
  }

}
