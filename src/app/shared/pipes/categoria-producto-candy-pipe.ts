import { Pipe, PipeTransform } from '@angular/core';
import { CategoriaProductoCandyEnum } from '../../features/producto-candy/categoria-producto-candy.enum';

@Pipe({
  name: 'categoriaProductoCandy',
})
export class CategoriaProductoCandyPipe implements PipeTransform {
  
  private readonly categoriasTexto: Record<CategoriaProductoCandyEnum,string> = {
    POCHOCLOS: "Pochoclos",
    BEBIDAS: "Bebidas",
    DULCES: "Dulces",
    SNACKS: "Snacks"
  }

  transform(value: CategoriaProductoCandyEnum, ...args: unknown[]): string {
    return this.categoriasTexto[value];
  }
}
