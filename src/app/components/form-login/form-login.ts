import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UsuarioLoginModel } from '../../models/usuario-login.model';
import { AccesosRapidos } from '../accesos-rapidos/accesos-rapidos';
@Component({
  imports: [ReactiveFormsModule, AccesosRapidos],
  selector: 'app-form-login',
  styleUrl: './form-login.scss',
  templateUrl: './form-login.html',
})
export class FormLogin {

  private authService = inject(AuthService);
  private formBuilder: FormBuilder = inject(FormBuilder);
  protected formulario = this.formBuilder.group({
    mail:["", [Validators.required, Validators.email]],
    contrasenia:["", Validators.required]
  })

  protected async enviar(): Promise<void>{
    const usuario: UsuarioLoginModel = 
    {
      mail: this.formulario.value.mail!,
      contrasenia: this.formulario.value.contrasenia!
    }
    await this.authService.loguear(usuario);
  }

  protected async clickAccesoRapido(usuario: UsuarioLoginModel){
    this.formulario.setValue({mail: usuario.mail, contrasenia: usuario.contrasenia})
    await this.enviar();
  }

}

