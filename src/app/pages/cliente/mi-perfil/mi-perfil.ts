import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClienteService } from '../../../features/gestion-usuarios/cliente/cliente.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { ClienteModelVisualizacion } from '../../../features/gestion-usuarios/cliente/dto/cliente-model-visualizacion.dto';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { ColorOjosPipe, TipoCuponPipe, TipoSangrePipe } from '../../../shared/pipes';
import { CuponesDeClientesServices } from '../../../features/cupones-de-clientes/cupones-de-clientes.services';
import { CuponesDeClientesVisualizacion } from '../../../features/cupones-de-clientes/dto/cupones-de-clientes-visualizacion.dto';
import { CompraService } from '../../../features/compra/compra.service';

@Component({
  imports: [Cargando, DatePipe, ColorOjosPipe, TipoSangrePipe, TipoCuponPipe],
  selector: 'app-mi-perfil',
  styleUrl: './mi-perfil.scss',
  templateUrl: './mi-perfil.html',
})
export class MiPerfil {

  private readonly clienteService = inject(ClienteService);
  private readonly compraService = inject(CompraService);
  private readonly authService = inject(AuthService);

  private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);
  protected cliente = signal<ClienteModelVisualizacion|null>(null);
  protected cupones = signal<CuponesDeClientesVisualizacion[]>([]);
  protected isLoadingInit = signal(true);

  async ngOnInit(){

    // El guard de la ruta ya asegura que hay un cliente logueado
    const idCliente = await this.authService.getIdUserLogueado();
    this.cliente.set(await this.clienteService.getClientePorID(idCliente!));
    // Un cupon con cantidad 0 ya fue usado
    const cupones = await this.cuponesDeClientesService.getCuponesPorCliente(idCliente!);
    this.cupones.set(cupones.filter((cupon)=> cupon.cantidad > 0));
    this.isLoadingInit.set(false);
  }

}
