import { Pipe, PipeTransform } from '@angular/core';
import { ColorOjosEnum } from '../../features/gestion-usuarios/cliente/color-ojos.enum';

@Pipe({
  name: 'colorOjos',
})
export class ColorOjosPipe implements PipeTransform {

  private readonly coloresOjosTextos: Record<ColorOjosEnum, string> = {
    MARRON: "Marrón",
    ROJO: "Rojo",
    AZUL: "Azul",
    VERDE: "Verde",
    GRIS: "Gris",
    AMARILLO: "Amarillo"
  }

  transform(value: ColorOjosEnum, ...args: unknown[]): string {
    return this.coloresOjosTextos[value];
  }
}
