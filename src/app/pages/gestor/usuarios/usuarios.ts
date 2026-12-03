import { Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { ZonaPipe } from '../../../shared/pipes';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { UsuarioService } from '../../../features/gestion-usuarios/usuario/usuario.service';
import { UsuarioModel } from '../../../features/gestion-usuarios/usuario/usuario.model';
import { RolesConZonaService } from '../../../features/roles-usuarios/roles-con-zonas.service';
import { RolConZonasModel } from '../../../features/roles-usuarios/rol-con-zonas.model';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';
import { ModalAsignarRol } from './components/modal-asignar-rol/modal-asignar-rol';

@Component({
  imports: [Cargando, CargandoDirective, ZonaPipe],
  selector: 'app-usuarios',
  styleUrl: './usuarios.scss',
  templateUrl: './usuarios.html',
})
export class Usuarios {

  private readonly usuarioService = inject(UsuarioService);
  private readonly rolesConZonaService = inject(RolesConZonaService);
  private readonly logService = inject(LogService);
  private readonly snackBar = inject(SnackBarService);
  private readonly matDialog = inject(MatDialog);

  protected isLoadingPage = signal(true);
  protected isLoadingAsignacion = signal<string|null>(null);
  protected administradores = signal<UsuarioModel[]>([]);
  protected roles = signal<RolConZonasModel[]>([]);


  protected async clickAsignarRol(usuario: UsuarioModel){

    const idRolElegido: string|null|undefined = await firstValueFrom(
      this.matDialog.open(ModalAsignarRol, {data: {usuario, roles: this.roles()}}).afterClosed()
    );
    if(idRolElegido === undefined || idRolElegido === (usuario.rol_admin?.id ?? null)) return;

    this.isLoadingAsignacion.set(usuario.id);
    await this.usuarioService.asignarRolAdminAlUsuario(usuario, idRolElegido);

    const rolElegido = this.roles().find(rol => rol.id === idRolElegido) ?? null;
    const nombreRol = rolElegido?.nombre ?? "Sin rol";
    await this.logService.crearMiLog(AccionLogEnum.ASIGNAR_ROL, `Administrador: ${usuario.mail} · Rol: ${nombreRol}`);

    this.administradores.update(administradores => administradores.map(a => a.id === usuario.id ? {...a, rol_admin: rolElegido} : a));
    this.snackBar.exito(`${usuario.nombre} ${usuario.apellido}: ${nombreRol}`);
    this.isLoadingAsignacion.set(null);
  }

  async ngOnInit(){
    this.administradores.set(await this.usuarioService.getUsuariosAdministradores());
    this.roles.set(await this.rolesConZonaService.getRolesConZonas());
    this.isLoadingPage.set(false);
  }

}
