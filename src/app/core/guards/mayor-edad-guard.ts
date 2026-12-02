import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { FuncionService } from '../../features/funcion/funcion.service';
import { AuthService } from '../supabase/auth.service';
import { IdNoExiste } from '../errores-propios/id-no-existe.error';
import { ClienteService } from '../../features/gestion-usuarios/cliente/cliente.service';
import { ClasificacionPeliculasEnum } from '../../features/pelicula/pelicula/clasificacion-peliculas.enum';
import { MatDialog } from '@angular/material/dialog';
import { ModalError } from '../../shared/components/modal-error/modal-error';
import { ModalInformacion } from '../../shared/components/modal-informacion/modal-informacion';
import { PeliculaService } from '../../features/pelicula/pelicula/pelicula.service';
import { convertirFechaATexto } from '../../shared/helpers/fechas';
export const mayorEdadGuard: CanActivateFn = async (route, state) => {
  
  const funcionService = inject(FuncionService);
  const authService = inject(AuthService);
  const clienteService = inject(ClienteService)
  const peliculaService = inject(PeliculaService)
  const modal = inject(MatDialog);

  const idFuncion = route.paramMap.get("id");

  if(!idFuncion){
    throw new IdNoExiste();
  }

  const funcion = await funcionService.getPorID(idFuncion);
  const pelicula = await peliculaService.getPorID(funcion.peliculaId);
  const clasificacionPeli = pelicula.clasificacion;
  
  if(clasificacionPeli === ClasificacionPeliculasEnum.SIN_RESTRICCION){
    return true
  }
  
  let edadMinima = 13

  if(clasificacionPeli === ClasificacionPeliculasEnum.MAYORES_DE_18){
    edadMinima = 18;
  }

  const idUsuario = await authService.getIdUserLogueado()
  if(!idUsuario){
    modal.open(ModalInformacion, {data: `Esta película es para mayores de ${edadMinima} años.`});
    return true
  }

  const usuario = await clienteService.getClientePorID(idUsuario);
  const fechaLimite = new Date();
  fechaLimite.setFullYear(fechaLimite.getFullYear() - edadMinima)

  const cumpleEdad = usuario.fecha_nacimiento.slice(0, 10) <= convertirFechaATexto(fechaLimite);
  if(!cumpleEdad){
    modal.open(ModalError, {data: `Esta película es para mayores de ${edadMinima} años.`});
  }
  return cumpleEdad

};
