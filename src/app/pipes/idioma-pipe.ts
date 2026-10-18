import { Pipe, PipeTransform } from '@angular/core';
import { IdiomaEnum,idiomasTextos } from '../enums/idioma.enum';
@Pipe({
  name: 'idioma',
})
export class IdiomaPipe implements PipeTransform {
  transform(value: IdiomaEnum[]|IdiomaEnum, ...args: unknown[]): string {

    if(Array.isArray(value)){
      let resultado = value.map((idioma)=>{return idiomasTextos[idioma]});
      return resultado.join("\n");
    }
    return idiomasTextos[value];
    
    
  }
}
