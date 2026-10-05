import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../services/supabase/auth.service';
import { BtnCerrarSesion, BtnNavHome } from '../../../../components/buttons';
@Component({
  imports: [BtnCerrarSesion, BtnNavHome, RouterLink, RouterLinkActive],
  selector: 'app-navegacion',
  styleUrl: './navegacion.scss',
  templateUrl: './navegacion.html',
})
export class Navegacion {
  /* La misma barra sirve para anonimo y cliente, cambia segun haya sesion o no */
  protected authService = inject(AuthService);
}
