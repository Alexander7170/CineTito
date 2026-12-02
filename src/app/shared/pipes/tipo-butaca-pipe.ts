import { Pipe, PipeTransform } from '@angular/core';
import { TipoButacaEnum } from '../../features/butacas/butaca-tipo/tipo-butaca.enum';

@Pipe({
  name: 'tipoButaca',
})
export class TipoButacaPipe implements PipeTransform {

  private readonly tiposTexto: Record<TipoButacaEnum,string> = {
    ESTANDAR: "Estandar",
    VIP: "VIP",
    DISCAPACITADOS: "Discapacitados"
  }

  transform(value: TipoButacaEnum, ...args: unknown[]): string {
    return this.tiposTexto[value];
  }
}
