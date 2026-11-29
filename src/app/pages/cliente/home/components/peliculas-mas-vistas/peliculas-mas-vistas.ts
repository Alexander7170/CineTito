import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PeliculaService } from '../../../../../features/pelicula/pelicula/pelicula.service';
import { PeliculaModel } from '../../../../../features/pelicula/pelicula/pelicula.model';
import { Cargando } from '../../../../../shared/components/cargando/cargando';
import { ClasificacionPipe, DuracionPipe } from '../../../../../shared/pipes';
import { TarjetaPelicula } from '../../../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { ReseniaService } from '../../../../../features/resenia/resenia.service';

@Component({
  imports: [RouterLink, Cargando, TarjetaPelicula],
  selector: 'app-peliculas-mas-vistas',
  styleUrl: './peliculas-mas-vistas.scss',
  templateUrl: './peliculas-mas-vistas.html',
})
export class PeliculasMasVistas {

  private readonly peliculaService = inject(PeliculaService);
  private readonly reseniaService = inject(ReseniaService);

  protected isLoading = signal(true);
  protected pelisMasVistas = signal<PeliculaModel[]>([]);

  async ngOnInit(){

    const peliculas = await this.peliculaService.get3PeliculasMasVistas();
    await this.reseniaService.asignarPromediosAPeliculas(peliculas)
    this.pelisMasVistas.set(peliculas);
    this.isLoading.set(false)
  }

}
