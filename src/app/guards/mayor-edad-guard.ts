import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { FuncionService } from '../services/funcion.service';
import { AuthService } from '../services/supabase/auth.service';
import { IdNoExiste } from '../erroresPropios/IdNoExiste';
import { UsuarioService } from '../services/usuarios/usuario.service';
import { ClienteService } from '../services/usuarios/cliente.service';
import { ClasificacionPeliculasEnum } from '../enums/clasificacion-peliculas.enum';
import { MatDialog } from '@angular/material/dialog';
import { ModalError } from '../components/modal-error/modal-error';
import { ModalInformacion } from '../components/modal-informacion/modal-informacion';
export const mayorEdadGuard: CanActivateFn = async (route, state) => {
  
  const funcionService = inject(FuncionService);
  const authService = inject(AuthService);
  const clienteService = inject(ClienteService)
  const modal = inject(MatDialog);

  const idFuncion = route.paramMap.get("id");

  if(!idFuncion){
    throw new IdNoExiste();
  }

  const clasificacionPeli = (await funcionService.getFuncionPorID(idFuncion)).pelicula.clasificacion;

  if(clasificacionPeli === ClasificacionPeliculasEnum.SIN_RESTRICCION){
    return true
  }
  
  let edadMinima = 13

  if(clasificacionPeli === ClasificacionPeliculasEnum.MAYORES_DE_18){
    edadMinima = 18;
  }

  const idUsuario = await authService.getIdUsuarioActual()
  if(!idUsuario){
    modal.open(ModalInformacion, {data: `Esta película es para mayores de ${edadMinima} años.`});
    return true
  }

  const usuario = await clienteService.getClientePorID(idUsuario);
  const fechaLimite = new Date();
  const fechaNacimientoUser = new Date(usuario.fecha_nacimiento);
  fechaLimite.setFullYear(fechaLimite.getFullYear() - edadMinima)

  const cumpleEdad = fechaNacimientoUser <= fechaLimite;
  if(!cumpleEdad){
    modal.open(ModalError, {data: `Esta película es para mayores de ${edadMinima} años.`});
  }
  return cumpleEdad

};
