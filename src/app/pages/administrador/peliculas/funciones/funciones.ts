import { Component, inject } from '@angular/core';
import { FuncionService } from '../../../../services/funcion.service';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { IdiomaEnum } from '../../../../enums/idioma.enum';

@Component({
  imports: [],
  selector: 'app-funciones',
  styleUrl: './funciones.scss',
  templateUrl: './funciones.html',
})
export class Funciones {

  private readonly funcionService = inject(FuncionService);

  ngOnInit(){
  }

}
