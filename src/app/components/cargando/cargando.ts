import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-cargando',
  styleUrl: './cargando.scss',
  templateUrl: './cargando.html',
})
export class Cargando {
  public mensaje = input('Cargando...');
}
