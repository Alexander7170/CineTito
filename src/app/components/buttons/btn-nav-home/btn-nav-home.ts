import { Component, inject } from '@angular/core';
import { NavegacionService } from '../../../services/navegacion.service';
import { AuthService } from '../../../services/supabase/auth.service';

@Component({
  imports: [],
  selector: 'app-btn-nav-home',
  styleUrl: './btn-nav-home.scss',
  templateUrl: './btn-nav-home.html',
})
export class BtnNavHome {
  private navegacionService = inject(NavegacionService);
  private authService = inject(AuthService);

  // Lleva al home del rol actual (admin, empleado o cliente)
  public irAHome(){
    this.navegacionService.navegarAHome(this.authService.rolUser);
  }

}
