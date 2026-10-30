import { Component, inject, signal } from '@angular/core';
import { CompraService } from '../../../services/compra.service';
import { CompraVisualizacion } from '../../../models/compra.model';
import { AuthService } from '../../../services/supabase/auth.service';
import { EstadoCompraEnum } from '../../../enums/estado-compra.enum';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../components/cargando/cargando';
import { HorarioPipe, IdiomaPipe } from '../../../pipes';
import { calcularTotalCompra } from '../../../utils/calcularTotalCompra';

@Component({
  imports: [Cargando, DatePipe, RouterLink, HorarioPipe, IdiomaPipe],
  selector: 'app-mis-compras',
  styleUrl: './mis-compras.scss',
  templateUrl: './mis-compras.html',
})
export class MisCompras {

  private readonly compraService = inject(CompraService);
  private readonly authService = inject(AuthService);

  protected isLoadingPage = signal(true);
  protected misComprasAbonadas = signal<CompraVisualizacion[]>([]);
  protected readonly calcularTotalCompra = calcularTotalCompra;

  private async setMisCompras(){

    const idLogueado = await this.authService.getIdUsuarioActual();
    if(!idLogueado){
      throw new Error("No se puede ver las compras si no estas logueado")
    }

    this.misComprasAbonadas.set(await this.compraService.getCompraPorClientePorEstado(idLogueado,EstadoCompraEnum.ABONADA))
  }

  async ngOnInit(){

    await this.setMisCompras();
    this.isLoadingPage.set(false)
  }
  
}
