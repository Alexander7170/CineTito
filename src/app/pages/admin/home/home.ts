import { Component } from '@angular/core';
import { BtnCerrarSesion } from '../../../components/btn-cerrar-sesion/btn-cerrar-sesion';

@Component({
  imports: [BtnCerrarSesion],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
