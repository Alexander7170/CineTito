import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { NavegacionService } from '../services/navegacion.service';
import { AuthService } from '../services/supabase/auth.service';
import { RolUsuarioEnum } from '../enums/rol-usuario.enum';

export const esRolUsuarioGuard: CanActivateFn = async (route, state) => {

  const navegacionService = inject(NavegacionService);

  const rolesPermitidos: RolUsuarioEnum[] = route.data["rolesPermitidos"];
  const rolUsuarioActual: RolUsuarioEnum = await inject(AuthService).rolDelUsuario();
  if(rolesPermitidos.includes(rolUsuarioActual)) return true
  navegacionService.navegarAHome(rolUsuarioActual);
  return false

};
