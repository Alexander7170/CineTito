import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { getRutaHome } from '../../shared/helpers/ruta-home';
import { RolUsuarioEnum } from '../../features/gestion-usuarios/usuario/rol-usuario.enum';
import { UsuarioService } from '../../features/gestion-usuarios/usuario/usuario.service';

export const esRolUsuarioGuard: CanActivateFn = async (route, state) => {

  const router = inject(Router);
  const usuarioService = inject(UsuarioService);

  const rolesPermitidos: RolUsuarioEnum[] = route.data["rolesPermitidos"];
  const rolUsuarioActual = await usuarioService.getRolUserLogueado();

  if(!rolesPermitidos.includes(rolUsuarioActual)){
    router.navigateByUrl(getRutaHome(rolUsuarioActual));
    return false
  } 
  return true
    
  
  

};
