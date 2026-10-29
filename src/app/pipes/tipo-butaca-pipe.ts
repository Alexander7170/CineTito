import { Pipe, PipeTransform } from '@angular/core';
import { TipoButacaEnum } from '../enums/tipo-butaca.enum';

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
