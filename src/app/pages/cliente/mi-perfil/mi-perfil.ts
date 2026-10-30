import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClienteService } from '../../../services/cliente.service';
import { AuthService } from '../../../services/supabase/auth.service';
import { ClienteModelVisualizacion } from '../../../models/usuarios/cliente.model';
import { Cargando } from '../../../components/cargando/cargando';
import { ColorOjosPipe, TipoCuponPipe, TipoSangrePipe } from '../../../pipes';
import { CuponesDeClientesServices } from '../../../services/cupones-de-clientes.services';
import { CuponesDeClientesVisualizacion } from '../../../models/cupones-de-clientes.model';
import { CompraService } from '../../../services/compra.service';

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
    const idCliente = await this.authService.getIdUsuarioActual();
    this.cliente.set(await this.clienteService.getClientePorID(idCliente!));
    // Un cupon con cantidad 0 ya fue usado
    const cupones = await this.cuponesDeClientesService.getCuponesPorCliente(idCliente!);
    this.cupones.set(cupones.filter((cupon)=> cupon.cantidad > 0));
    this.isLoadingInit.set(false);
  }

}
