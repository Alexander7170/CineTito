import { Pipe, PipeTransform } from '@angular/core';
import { GeneroPeliculaEnum } from '../../features/pelicula/pelicula-genero/genero-pelicula.enum';
@Pipe({
  name: 'genero',
})
export class GeneroPipe implements PipeTransform {

    private readonly generoPeliculaTexto: Record<GeneroPeliculaEnum, string> = {
    TERROR: "Terror",
    HORROR: "Horror",
    SUSPENSO: "Suspenso",
    MISTERIO: "Misterio",
    ROMANCE: "Romance",
    COMEDIA: "Comedia",
    CIENCIA_FICCION: "Ciencia Ficción",
    DOCUMENTAL: "Documental",
    MUSICAL: "Musical",
    ANIMADA: "Animada",
    ANIME: "Anime",
    AVENTURA: "Aventura",
    DRAMA :"Drama",
    FANTASIA :"Fantasía",
    ACCION :"Acción"
}

  transform(value: GeneroPeliculaEnum[]|GeneroPeliculaEnum, ...args: unknown[]): string {
    if(Array.isArray(value)){
      let resultado = value.map((v)=>{ return this.generoPeliculaTexto[v]});
      return resultado.join("\n");
    }
    return this.generoPeliculaTexto[value];
    
  }
  
}
