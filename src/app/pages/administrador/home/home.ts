import { Component } from '@angular/core';
import { BtnCerrarSesion } from '../../../components/buttons/btn-cerrar-sesion/btn-cerrar-sesion';
import { RouterLink } from '@angular/router';

@Component({
  imports: [BtnCerrarSesion, RouterLink],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
