import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { BtnCerrarSesion, BtnNavHome } from '../../components/buttons';
@Component({
  imports: [RouterOutlet, BtnNavHome, BtnCerrarSesion, RouterLink],
  selector: 'app-administrador',
  styleUrl: './administrador.scss',
  templateUrl: './administrador.html',
})
export class Administrador {
  
}
