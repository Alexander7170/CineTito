import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { BtnCerrarSesion } from '../../shared/components/buttons';
import { Navegacion } from '../../shared/components/navegacion/navegacion';
@Component({
  imports: [RouterOutlet, BtnCerrarSesion, Navegacion, RouterLink, RouterLinkActive],
  selector: 'app-administrador',
  styleUrl: './administrador.scss',
  templateUrl: './administrador.html',
})
export class Administrador {

}
