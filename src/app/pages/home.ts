import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../core/supabase/auth.service';
import { RolUsuarioEnum } from '../features/gestion-usuarios/usuario/rol-usuario.enum';
import { UsuarioModel } from '../features/gestion-usuarios/usuario/usuario.model';
import { UsuarioService } from '../features/gestion-usuarios/usuario/usuario.service';
import { getRutaHome } from '../shared/helpers/ruta-home';
import { LoginModal } from './login-modal/login-modal';
import { SuscripcionPushService } from '../features/suscripcion-push/suscripcion-push.service';
import { ZonasEnum } from '../features/roles-usuarios/zonas.enum';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
  // Las paginas del admin (candy, peliculas) necesitan el alto exacto de la pantalla para scrollear solo la tabla
  host: { '[class.alto-pantalla]': 'userLogueado()?.rol === rolUsuarioEnum.ADMINISTRADOR || userLogueado()?.rol === rolUsuarioEnum.GESTOR' },
})
export class Home {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly matDialog = inject(MatDialog);
  private readonly suscripcionPushService = inject(SuscripcionPushService);

  protected isLoadingPage = signal(true);
  protected userLogueado = signal<UsuarioModel | null>(null);
  protected rolUsuarioEnum = RolUsuarioEnum;
  protected zonasEnum = ZonasEnum;

  protected tieneZona(zona: ZonasEnum): boolean {
    return this.userLogueado()?.rol_admin?.zonasQueCubre.includes(zona) ?? false;
  }

  protected rutaHome(): string {
    return getRutaHome(this.userLogueado()?.rol ?? RolUsuarioEnum.ANONIMO);
  }

  protected async cerrarSesion() {
    if (this.userLogueado()?.rol === RolUsuarioEnum.CLIENTE) {
      await this.suscripcionPushService.desregistrarDispositivo();
    }
    await this.authService.cerrarSesion();
    this.userLogueado.set(null);
    this.router.navigateByUrl(this.rutaHome());
  }

  protected async iniciarSesion() {
    const rol: RolUsuarioEnum | undefined = await firstValueFrom(this.matDialog.open(LoginModal).afterClosed());
    if (!rol) return;
    const usuario = await this.usuarioService.getUserLogueado();
    this.userLogueado.set(usuario);
    this.router.navigateByUrl(getRutaHome(rol));
    await this.registrarDispositivoDelCliente(usuario);
  }

  private async registrarDispositivoDelCliente(usuario: UsuarioModel | null) {
    if (usuario?.rol === RolUsuarioEnum.CLIENTE) {
      await this.suscripcionPushService.registrarDispositivoSiHayPermiso(usuario.id);
    }
  }

  async ngOnInit() {
    const usuario = await this.usuarioService.getUserLogueado();
    this.userLogueado.set(usuario);
    this.isLoadingPage.set(false);
    await this.registrarDispositivoDelCliente(usuario);
  }
}
