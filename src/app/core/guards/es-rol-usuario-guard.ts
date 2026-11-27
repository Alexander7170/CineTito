import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { NavegacionService } from '../../shared/services/navegacion.service';
import { AuthService } from '../supabase/auth.service';
import { RolUsuarioEnum } from '../../features/usuario/rol-usuario.enum';

export const esRolUsuarioGuard: CanActivateFn = async (route, state) => {

  const navegacionService = inject(NavegacionService);

  const rolesPermitidos: RolUsuarioEnum[] = route.data["rolesPermitidos"];
  const rolUsuarioActual: RolUsuarioEnum = inject(AuthService).rolUser;
  
  let puedePasar:boolean = true;
  if(!rolesPermitidos.includes(rolUsuarioActual)){
    navegacionService.navegarAHome(rolUsuarioActual);
    puedePasar = false;
  } 
  return puedePasar
    
  
  

};
