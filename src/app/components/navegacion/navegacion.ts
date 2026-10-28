import { Component } from '@angular/core';
import { BtnNavHome } from '../buttons';

// Barra de navegacion de todos los roles. El logo (home) siempre esta a la izquierda
// y los botones de cada rol se pasan adentro de la etiqueta: <app-navegacion> ...botones... </app-navegacion>
@Component({
  imports: [BtnNavHome],
  selector: 'app-navegacion',
  styleUrl: './navegacion.scss',
  templateUrl: './navegacion.html',
})
export class Navegacion {}
