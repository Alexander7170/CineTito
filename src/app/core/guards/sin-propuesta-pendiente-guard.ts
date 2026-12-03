import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../supabase/auth.service';
import { PropuestaPeliculaService } from '../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { SnackBarService } from '../../shared/services/snack-bar.service';
import { PropuestaPendienteError } from '../errores-propios/propuesta-pendiente.error';

export const sinPropuestaPendienteGuard: CanActivateFn = async (route, state) => {

  const router = inject(Router);
  const authService = inject(AuthService);
  const propuestaPeliculaService = inject(PropuestaPeliculaService);
  const snackBar = inject(SnackBarService);

  const idCliente = await authService.getIdUserLogueado();
  const propuestaPendiente = await propuestaPeliculaService.getMiPropuestaPendiente(idCliente!);

  if(propuestaPendiente){
    snackBar.error(new PropuestaPendienteError().message, 5);
    router.navigateByUrl("/cliente/mis-propuestas");
    return false;
  }
  return true;

};
