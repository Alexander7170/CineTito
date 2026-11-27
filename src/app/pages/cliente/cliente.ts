import { Component, inject, signal } from '@angular/core';
import {MatDialogModule, MatDialog} from "@angular/material/dialog"

import { RouterOutlet } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/supabase/auth.service';
import { BtnCerrarSesion } from '../../shared/components/buttons';
import { Navegacion } from '../../shared/components/navegacion/navegacion';
import { LoginModal } from './modals/login-modal/login-modal';
import { RolUsuarioEnum } from '../../features/usuario/rol-usuario.enum';
@Component({
  imports: [MatDialogModule, RouterOutlet, BtnCerrarSesion, Navegacion, RouterLink, RouterLinkActive],
  selector: 'app-cliente',
  styleUrl: './cliente.scss',
  templateUrl: './cliente.html',
})
export class Cliente {
  private readonly modalIngresarCine = inject(MatDialog);
  protected readonly RolUsuarioEnum = RolUsuarioEnum;
  protected readonly authService = inject(AuthService);

  public clickIniciarSesion(){
    const modal = this.modalIngresarCine.open(LoginModal);
  }
}
