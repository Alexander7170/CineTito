import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { NavegacionService } from '../services/navegacion.service';
import { AuthService } from '../services/auth.service';

export const tipoLoginGuard: CanActivateFn = async (route, state) => {
  console.log(route, state);
  const usuarioActual = inject(AuthService).usuarioActual();
  const navegacionService = inject(NavegacionService);
  if(usuarioActual?.id){
    await navegacionService.navegarAHomePorId(usuarioActual.id);
    return false
  }
  return true
};
