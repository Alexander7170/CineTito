import { Component, inject } from '@angular/core';
import { NavegacionService } from '../../../services/navegacion.service';
import { RolUsuarioEnum } from '../../../enums/rol-usuario.enum';

@Component({
  imports: [],
  selector: 'app-btn-nav-home',
  styleUrl: './btn-nav-home.scss',
  templateUrl: './btn-nav-home.html',
})
export class BtnNavHome {
  private navegacionService = inject(NavegacionService);
  private rolUsuario: RolUsuarioEnum = RolUsuarioEnum.ANONIMO;
  
  public irAHome(){
    this.navegacionService.navegarAHome(this.rolUsuario);
  }

}
