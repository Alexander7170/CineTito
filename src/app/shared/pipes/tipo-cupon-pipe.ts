import { Pipe, PipeTransform } from '@angular/core';
import { TipoCuponesEnum } from '../../features/gestion-cupones/cupon/tipo-cupones.enum';

@Pipe({
  name: 'tipoCupon',
})
export class TipoCuponPipe implements PipeTransform {

  private readonly tiposTexto: Record<TipoCuponesEnum,string> = {
    PRIMERA_COMPRA: "Primera compra",
    MAYOR_50_ANIOS: "Mayor de 50 años"
  }

  transform(value: TipoCuponesEnum, ...args: unknown[]): string {
    return this.tiposTexto[value];
  }
}
