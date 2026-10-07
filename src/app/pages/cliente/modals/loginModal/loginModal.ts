import { Component, signal } from '@angular/core';
import { FormLogin } from './form-login/form-login';
import { FormCliente } from './form-cliente/form-cliente';

@Component({
  imports: [FormLogin, FormCliente],
  selector: 'app-login-modal',
  styleUrl: './loginModal.scss',
  templateUrl: './loginModal.html',
})
export class LoginModal {
  protected quiereRegistrarse = signal(false);
}
