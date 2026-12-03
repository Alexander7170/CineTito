import { Pipe, PipeTransform } from '@angular/core';
import { AccionLogEnum } from '../../features/gestion-log/accion-log.enum';

@Pipe({
  name: 'accionLog',
})
export class AccionLogPipe implements PipeTransform {

  private readonly accionesTexto: Record<AccionLogEnum,string> = {
    CREAR_PELICULA: "Crear película",
    MODIFICAR_PELICULA: "Modificar película",
    CAMBIAR_ACTIVIDAD_PELICULA: "Cambiar actividad de película",
    CREAR_FUNCION: "Crear función",
    CREAR_PRODUCTO: "Crear producto",
    MODIFICAR_PRODUCTO: "Modificar producto",
    CAMBIAR_ACTIVIDAD_PRODUCTO: "Cambiar actividad de producto",
    MODIFICAR_FORMATO: "Modificar formato",
    MODIFICAR_RECARGO_VIP: "Modificar recargo VIP",
    MODIFICAR_CUPON: "Modificar cupón",
    GENERAR_CUPONES_MAYORES_50: "Generar cupones mayores de 50",
    VALIDAR_COMPRA: "Validar compra",
    MODIFICAR_PRECIO_COMBO: "Modificar precio de combo",
    ACEPTAR_PROPUESTA: "Aceptar propuesta de película",
    RECHAZAR_PROPUESTA: "Rechazar propuesta de película",
    CREAR_ROL: "Crear rol",
    ASIGNAR_ROL: "Asignar rol",
    CANCELAR_FUNCION: "Cancelar función"
  }

  transform(value: AccionLogEnum, ...args: unknown[]): string {
    return this.accionesTexto[value];
  }
}
