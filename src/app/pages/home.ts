import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../core/supabase/auth.service';
import { RolUsuarioEnum } from '../features/gestion-usuarios/usuario/rol-usuario.enum';
import { UsuarioModel } from '../features/gestion-usuarios/usuario/usuario.model';
import { UsuarioService } from '../features/gestion-usuarios/usuario/usuario.service';
import { getRutaHome } from '../shared/helpers/ruta-home';
import { LoginModal } from './cliente/components/login-modal/login-modal';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
  // Las paginas del admin (candy, peliculas) necesitan el alto exacto de la pantalla para scrollear solo la tabla
  host: { '[class.alto-pantalla]': 'userLogueado()?.rol === rolUsuarioEnum.ADMINISTRADOR' },
})
export class Home {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly matDialog = inject(MatDialog);

  protected isLoadingPage = signal(true);
  protected userLogueado = signal<UsuarioModel | null>(null);
  protected rolUsuarioEnum = RolUsuarioEnum;

  protected rutaHome(): string {
    return getRutaHome(this.userLogueado()?.rol ?? RolUsuarioEnum.ANONIMO);
  }

  protected async cerrarSesion() {
    await this.authService.cerrarSesion();
    this.userLogueado.set(null);
    this.router.navigateByUrl(this.rutaHome());
  }

  protected async iniciarSesion() {
    const rol: RolUsuarioEnum | undefined = await firstValueFrom(this.matDialog.open(LoginModal).afterClosed());
    if (!rol) return;
    this.userLogueado.set(await this.usuarioService.getUserLogueado());
    this.router.navigateByUrl(getRutaHome(rol));
  }

  async ngOnInit() {
    const usuario = await this.usuarioService.getUserLogueado();
    this.userLogueado.set(usuario);
    this.isLoadingPage.set(false);
  }
}
