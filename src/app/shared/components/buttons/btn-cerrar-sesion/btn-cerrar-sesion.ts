import { Component, inject } from '@angular/core';
import { AuthService } from '../../../../core/supabase/auth.service';

@Component({
  imports: [],
  selector: 'app-btn-cerrar-sesion',
  styleUrl: './btn-cerrar-sesion.scss',
  templateUrl: './btn-cerrar-sesion.html',
})
export class BtnCerrarSesion {

  private authService = inject(AuthService);

  protected async cerrarSesion(){
    await this.authService.cerrarSesion();
  }
  
}
