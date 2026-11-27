import { Component, signal } from '@angular/core';
import { FormLogin } from './form-login/form-login';
import { FormCliente } from './form-cliente/form-cliente';

@Component({
  imports: [FormLogin, FormCliente],
  selector: 'app-login-modal',
  styleUrl: './login-modal.scss',
  templateUrl: './login-modal.html',
})
export class LoginModal {
  protected quiereRegistrarse = signal(false);
}
