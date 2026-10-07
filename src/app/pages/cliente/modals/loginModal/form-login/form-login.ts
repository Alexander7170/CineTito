import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../../../../services/supabase/auth.service';
import { UsuarioLoginModel } from '../../../../../models/usuarios/usuario-login.model';
import { MatDialogClose } from '@angular/material/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { LoginModal } from '../loginModal';
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-login',
  styleUrl: './form-login.scss',
  templateUrl: './form-login.html',
})
export class FormLogin {

  private authService = inject(AuthService);
  private formBuilder: FormBuilder = inject(FormBuilder);
  private modal = inject(MatDialogRef<LoginModal>);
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
    this.modal.close();
  }

  protected async accederComoAdmin() {
    this.setearAccesosRapidos("administrador@cinetito.com", "Cine123!");
  }
  protected async accederComoEmpleado() {
    this.setearAccesosRapidos("empleado@cinetito.com", "Cine123!");
  }
  protected async accederComoCliente() {
    this.setearAccesosRapidos("cliente@cinetito.com", "Cine123!");
  }
  private async setearAccesosRapidos(mail:string, constrasenia:string){
    this.formulario.controls.mail.setValue(mail);
    this.formulario.controls.contrasenia.setValue(constrasenia);
    await this.enviar();
  }

}

