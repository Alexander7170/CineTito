import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClienteService } from '../../../services/usuarios/cliente.service';
import { AuthService } from '../../../services/supabase/auth.service';
import { ClienteModelVisualizacion } from '../../../models/usuarios/cliente.model';
import { Cargando } from '../../../components/cargando/cargando';
import { ColorOjosPipe, TipoSangrePipe } from '../../../pipes';

@Component({
  imports: [Cargando, DatePipe, ColorOjosPipe, TipoSangrePipe],
  selector: 'app-mi-perfil',
  styleUrl: './mi-perfil.scss',
  templateUrl: './mi-perfil.html',
})
export class MiPerfil {

  private readonly clienteService = inject(ClienteService);
  private readonly authService = inject(AuthService);
  protected cliente = signal<ClienteModelVisualizacion|null>(null);
  protected isLoadingInit = signal(true);

  async ngOnInit(){

    // El guard de la ruta ya asegura que hay un cliente logueado
    const idCliente = await this.authService.getIdUsuarioActual();
    this.cliente.set(await this.clienteService.getClientePorID(idCliente!));
    this.isLoadingInit.set(false);
  }

}
