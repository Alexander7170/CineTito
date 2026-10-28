import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BtnCerrarSesion } from '../../components/buttons';
import { Navegacion } from '../../components/navegacion/navegacion';

@Component({
  imports: [RouterOutlet, BtnCerrarSesion, Navegacion],
  selector: 'app-empleado',
  styleUrl: './empleado.scss',
  templateUrl: './empleado.html',
})
export class Empleado {}
