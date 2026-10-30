import { Component, inject, signal } from '@angular/core';
import { CompraService } from '../../../services/compra.service';
import { CompraVisualizacion } from '../../../models/compra.model';
import { AuthService } from '../../../services/supabase/auth.service';
import { EstadoCompraEnum } from '../../../enums/estado-compra.enum';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Cargando } from '../../../components/cargando/cargando';
import { ReseniaService } from '../../../services/resenia.service';
import { ReseniaModel } from '../../../models/resenia.model';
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

  private async setMisPeliculasVistas(){

    const idLogueado = await this.authService.getIdUsuarioActual();
    if(!idLogueado){
      throw new Error("No se puede ver las compras si no estas logueado")
    }

    const compras = await this.compraService.getCompraPorClientePorEstado(idLogueado,EstadoCompraEnum.VALIDADA);

    // Una sola vez cada pelicula: se queda con la funcion mas vieja, la primera vez que la vio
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
