import { Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CompraEnCursoService } from '../../../../services/compra-en-curso.service';
import { ClasificacionPipe, IdiomaPipe } from '../../../../pipes';
import { ImagenRespaldoDirective } from '../../../../directives/imagen-respaldo.directive';

@Component({
  imports: [MatIconModule, ClasificacionPipe, IdiomaPipe, ImagenRespaldoDirective],
  selector: 'app-resumen-compra',
  styleUrl: './resumen-compra.scss',
  templateUrl: './resumen-compra.html',
})
export class ResumenCompra {

  protected compraEnCurso = inject(CompraEnCursoService);
  public paso = input.required<number>();
  public isLoadingPago = input(false);
  public avanzar = output();
  // Hasta que el recargo VIP se guarde en la base
  protected readonly recargoVip = 0;

  protected get textoBoton(): string {
    if(this.paso() === 1){
      return "Elegir las butacas";
    }
    if(this.paso() === 2){
      return "Continuar al sector candy";
    }
    return "Pagar";
  }

  // Desde las butacas en adelante, tiene que haber una butaca por cada entrada
  protected get puedeAvanzar(): boolean {
    const total = this.compraEnCurso.totalEntradas;
    if(this.paso() === 1){
      return total > 0;
    }
    return total > 0 && this.compraEnCurso.butacasElegidas().length === total && !this.isLoadingPago();
  }
}
