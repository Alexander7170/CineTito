import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompraService } from '../../../../../services/compra.service';
import { PeliculaService } from '../../../../../services/peliculas/pelicula.service';
import { PeliculaVisualizacion } from '../../../../../models/pelicula.model';
import { EstadoCompraEnum } from '../../../../../enums/estado-compra.enum';
import { Cargando } from '../../../../../components/cargando/cargando';
import { ClasificacionPipe, DuracionPipe } from '../../../../../pipes';

@Component({
  imports: [RouterLink, Cargando, ClasificacionPipe, DuracionPipe],
  selector: 'app-peliculas-mas-vistas',
  styleUrl: './peliculas-mas-vistas.scss',
  templateUrl: './peliculas-mas-vistas.html',
})
export class PeliculasMasVistas {

  private readonly compraService = inject(CompraService);
  private readonly peliculaService = inject(PeliculaService);

  protected isLoading = signal(true);
  protected masVistas = signal<PeliculaVisualizacion[]>([]);
  // id de pelicula -> cantidad de entradas validadas
  protected vistasPorPelicula = new Map<string, number>();

  async ngOnInit(){

    const compras = await this.compraService.getCompraPorEstado(EstadoCompraEnum.VALIDADA);
    const cartelera = await this.peliculaService.getCartelera();

    // Cada entrada validada es una persona que vio la pelicula
    for(const entrada of compras.flatMap(compra => compra.entradas)){
      const idPelicula = entrada.funcion_butaca.funcion.pelicula.id;
      this.vistasPorPelicula.set(idPelicula, (this.vistasPorPelicula.get(idPelicula) ?? 0) + 1);
    }

    // Primero se mezcla y despues se ordena por vistas: las que empatan (ej: 0 vistas) quedan en orden aleatorio
    const mezcladas = [...cartelera].sort(() => Math.random() - 0.5);
    mezcladas.sort((a, b) => (this.vistasPorPelicula.get(b.id) ?? 0) - (this.vistasPorPelicula.get(a.id) ?? 0));

    this.masVistas.set(mezcladas.slice(0, 3));
    this.isLoading.set(false);
  }

}
