import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { CompraVisualizacion } from '../../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { Cargando } from '../../../shared/components/cargando/cargando';

@Component({
  imports: [Cargando, DatePipe],
  selector: 'app-historial-canjes',
  styleUrl: './historial-canjes.scss',
  templateUrl: './historial-canjes.html',
})
export class HistorialCanjes {

  private readonly compraService = inject(CompraService);
  private readonly authService = inject(AuthService);
  protected compras = signal<CompraVisualizacion[]>([]);
  protected isLoadingInit = signal(true);

  async ngOnInit(){

    // El guard de la ruta ya asegura que hay un cliente logueado
    const idCliente = await this.authService.getIdUserLogueado();
    const compras = await this.compraService.getPorCliente(idCliente!);

    // Solo quedan las entradas pagadas con puntos, y las compras que tengan algun canje
    const comprasConCanjes = compras
      .map(compra => ({...compra, entradas: compra.entradas.filter(entrada => entrada.puntos_abonados > 0)}))
      .filter(compra => compra.entradas.length > 0 || compra.canjes_candy.length > 0);

    this.compras.set(comprasConCanjes);
    this.isLoadingInit.set(false);
  }

}
