import { Component, inject } from '@angular/core';
import {MatDialogModule, MatDialog} from "@angular/material/dialog"

import { RouterOutlet } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './../../services/supabase/auth.service';
import { BtnCerrarSesion, BtnNavHome } from './../../components/buttons';
import { LoginModal } from './modals/loginModal/loginModal';
@Component({
  imports: [MatDialogModule, RouterOutlet, BtnCerrarSesion, BtnNavHome, RouterLink, RouterLinkActive],
  selector: 'app-cliente',
  styleUrl: './cliente.scss',
  templateUrl: './cliente.html',
})
export class Cliente {
  readonly modalIngresarCine = inject(MatDialog);
  readonly authService = inject(AuthService);

  public clickIniciarSesion(){
    const referncia = this.modalIngresarCine.open(LoginModal);
  }
}
