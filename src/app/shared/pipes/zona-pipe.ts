import { Pipe, PipeTransform } from '@angular/core';
import { ZonasEnum } from '../../features/roles-usuarios/zonas.enum';

@Pipe({
  name: 'zona',
})
export class ZonaPipe implements PipeTransform {

  private readonly zonasTexto: Record<ZonasEnum,string> = {
    ZONA_PELICULAS: "Películas y propuestas",
    ZONA_FUNCIONES: "Funciones",
    ZONA_FORMATOS: "Formatos",
    ZONA_CANDY: "Candy",
    ZONA_PANEL_LOG: "Panel log",
    ZONA_INFORMES: "Informes",
    ZONA_COMBOS: "Combos",
    ZONA_ESTADISTICAS: "Estadísticas"
  }

  transform(value: ZonasEnum, ...args: unknown[]): string {
    return this.zonasTexto[value];
  }
}
