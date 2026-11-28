import { Pipe, PipeTransform } from '@angular/core';
import { TipoSangreEnum } from '../../features/gestion-usuarios/cliente/tipo-sangre.enum';

@Pipe({
  name: 'tipoSangre',
})
export class TipoSangrePipe implements PipeTransform {

  private readonly tiposSangreTexto: Record<TipoSangreEnum, string> = {
    A_POSITIVO: "A+",
    A_NEGATIVO: "A-",
    B_POSITIVO: "B+",
    B_NEGATIVO: "B-",
    AB_POSITIVO: "AB+",
    AB_NEGATIVO: "AB-",
    O_POSITIVO: "O+",
    O_NEGATIVO: "O-"
  }

  transform(value: TipoSangreEnum, ...args: unknown[]): string {
    return this.tiposSangreTexto[value];
  }
}
