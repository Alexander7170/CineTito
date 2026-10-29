import { Component, inject } from '@angular/core';
import { CompraEnCursoService } from '../../../services/compra-en-curso.service';

@Component({
  selector: 'app-entradas',
  styleUrl: './entradas.scss',
  templateUrl: './entradas.html',
})
export class Entradas {

  protected compraEnCurso = inject(CompraEnCursoService);
}
