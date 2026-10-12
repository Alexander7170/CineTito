import { Pipe, PipeTransform } from '@angular/core';
import { GeneroPeliculaEnum } from '../enums/genero-pelicula.enum';
import { generoPeliculaTexto } from '../enums/genero-pelicula.enum';
@Pipe({
  name: 'genero',
})
export class GeneroPipe implements PipeTransform {
  transform(value: GeneroPeliculaEnum[], ...args: unknown[]): string {
    let resultado = value.map((v)=>{ return generoPeliculaTexto[v]});
    return resultado.join("\n");
  }
}
