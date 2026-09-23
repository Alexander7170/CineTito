import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [],
  selector: 'app-cerrar-sesion',
  styleUrl: './cerrar-sesion.scss',
  templateUrl: './cerrar-sesion.html',
})
export class CerrarSesion {

  private authService = inject(AuthService);

  protected cerrarSesion(){
    this.authService.cerrarSesion();
  }
  
}
