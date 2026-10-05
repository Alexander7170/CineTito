import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/supabase/auth.service';
import { NavegacionService } from '../services/navegacion.service';
export const estaLogueadoGuard: CanActivateFn = async(route, state) => {
  const navegacionService = inject(NavegacionService);
  const rolNoPermitido =  route.data["rolNoPermitido"];
  const rolUsuario = await inject(AuthService).rolDelUsuario();
  if(rolNoPermitido === rolUsuario){
    navegacionService.navegarAHome(rolUsuario);
    return false
  }
  return true;
};
