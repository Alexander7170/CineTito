import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sinopsis',
})
export class SinopsisPipe implements PipeTransform {
  transform(value: string, ...args: unknown[]): string {
    if(value.length < 20){
      return value
    }
    else{
      return value.slice(0,50).concat("...");
    }
  }
}
