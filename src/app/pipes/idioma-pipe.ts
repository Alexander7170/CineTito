import { Pipe, PipeTransform } from '@angular/core';
import { IdiomaEnum } from '../enums/idioma.enum';
@Pipe({
  name: 'idioma',
})
export class IdiomaPipe implements PipeTransform {
  
  private readonly idiomasTextos: Record<IdiomaEnum, string>= {
    CASTELLANO: "Castellano",
    SUBTITULADO: "Subtitulado"
  }

  transform(value: IdiomaEnum[]|IdiomaEnum, ...args: unknown[]): string {

    if(Array.isArray(value)){
      let resultado = value.map((idioma)=>{return this.idiomasTextos[idioma]});
      return resultado.join("\n");
    }
    return this.idiomasTextos[value];
    
    
  }
}
