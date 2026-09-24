import { Component } from '@angular/core';
import { BtnCerrarSesion } from '../../../components/btn-cerrar-sesion/btn-cerrar-sesion';
import { BtnMiPerfil } from '../../../components/btn-mi-perfil/btn-mi-perfil';

@Component({
  imports: [BtnCerrarSesion, BtnMiPerfil],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
