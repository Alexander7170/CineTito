import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UsuarioLoginModel } from '../../models/usuario-login.model';
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-login',
  styleUrl: './form-login.scss',
  templateUrl: './form-login.html',
})
export class FormLogin {

  private authService = inject(AuthService);
  private formBuilder: FormBuilder = inject(FormBuilder);
  protected formulario = this.formBuilder.group({
    email:["", [Validators.required, Validators.email]],
    password:["", Validators.required]
  })

  protected async enviar(): Promise<void>{
    const usuario: UsuarioLoginModel = 
    {
      mail: this.formulario.value.email!,
      contrasenia: this.formulario.value.password!
    }
    await this.authService.loguear(usuario);
  }
}

