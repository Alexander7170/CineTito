import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/supabase/auth.service';
import { UsuarioLoginModel } from '../../models/usuario-login.model';
import { FormLogin } from './components/form-login/form-login';
import { BtnRegistrarse } from './components/btn-registrarse/btn-registrarse';
import { AccesosRapidos } from './components/accesos-rapidos/accesos-rapidos';

@Component({
  imports: [FormLogin, BtnRegistrarse, AccesosRapidos],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(AuthService);

  protected async accesoRapido(usuario: UsuarioLoginModel) {
    await this.authService.loguear(usuario);
  }
}
