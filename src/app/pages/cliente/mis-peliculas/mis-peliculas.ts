import { Component, inject, signal } from '@angular/core';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { CompraVisualizacion } from '../../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { AuthService } from '../../../core/supabase/auth.service';
import { EstadoCompraEnum } from '../../../features/flujo-compra/compra/estado-compra.enum';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { ReseniaService } from '../../../features/resenia/resenia.service';
import { ReseniaModel } from '../../../features/resenia/resenia.model';
@Component({
  imports: [Cargando, DatePipe, RouterLink, MatIconModule],
  selector: 'app-mis-peliculas',
  styleUrl: './mis-peliculas.scss',
  templateUrl: './mis-peliculas.html',
})
export class MisPeliculas {

  private readonly compraService = inject(CompraService);
  private readonly authService = inject(AuthService);
  private readonly reseniaService = inject(ReseniaService);

  protected isLoadingPage = signal(true);
  protected misPeliculasVistas = signal<CompraVisualizacion[]>([]);
  protected misResenias = signal<ReseniaModel[]>([]);
  protected readonly estrellas = [1, 2, 3, 4, 5];
  protected peliculaGirada = signal<string|null>(null);

  protected girar(idPelicula: string){
    this.peliculaGirada.set(this.peliculaGirada() === idPelicula ? null : idPelicula);
  }

  private async setMisPeliculasVistas(){

    const idLogueado = await this.authService.getIdUserLogueado();
    if(!idLogueado){
      throw new Error("No se puede ver las compras si no estas logueado")
    }

    const compras = await this.compraService.getPorClientePorEstado(idLogueado,EstadoCompraEnum.VALIDADA);

    const comprasPorFuncion = compras.sort((a, b) =>
      a.entradas[0].funcion_butaca.funcion.fecha_inicio.localeCompare(b.entradas[0].funcion_butaca.funcion.fecha_inicio));
    const comprasSinRepetir = comprasPorFuncion.filter((compra, indice) =>
      comprasPorFuncion.findIndex(otra => otra.entradas[0].funcion_butaca.funcion.pelicula.id === compra.entradas[0].funcion_butaca.funcion.pelicula.id) === indice);

    this.misPeliculasVistas.set(comprasSinRepetir);
    this.misResenias.set(await this.reseniaService.getPorCliente(idLogueado));
  }

  protected getMiResenia(idPelicula: string): ReseniaModel|undefined{
    return this.misResenias().find(resenia => resenia.id_pelicula === idPelicula);
  }

  async ngOnInit(){

    await this.setMisPeliculasVistas();
    this.isLoadingPage.set(false)
  }

}
