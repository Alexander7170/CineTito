import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from '../../features/gestion-usuarios/usuario/usuario.service';
import { ZonasEnum } from '../../features/roles-usuarios/zonas.enum';
import { SnackBarService } from '../../shared/services/snack-bar.service';

export const tieneZonaGuard: CanActivateFn = async (route, state) => {

  const router = inject(Router);
  const usuarioService = inject(UsuarioService);
  const snackBar = inject(SnackBarService);

  const zona: ZonasEnum = route.data["zona"];
  const usuario = await usuarioService.getUserLogueado();

  if(!usuario?.rol_admin?.zonasQueCubre.includes(zona)){
    snackBar.error("Tu rol no tiene acceso a esa zona");
    router.navigateByUrl("/administrador/home");
    return false;
  }
  return true;

};
