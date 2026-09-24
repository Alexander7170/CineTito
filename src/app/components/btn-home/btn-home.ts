import { Component, inject } from '@angular/core';
import { NavegacionService } from '../../services/navegacion.service';
import { RolUsuarioEnum } from '../../enums/rol-usuario.enum';

@Component({
  imports: [],
  selector: 'app-btn-home',
  styleUrl: './btn-home.scss',
  templateUrl: './btn-home.html',
})
export class BtnHome {
  private navegacionService = inject(NavegacionService);
  private rolUsuario: RolUsuarioEnum = RolUsuarioEnum.ANONIMO;
  
  public irAHome(){
    this.navegacionService.navegarAHome(this.rolUsuario);
  }

}
