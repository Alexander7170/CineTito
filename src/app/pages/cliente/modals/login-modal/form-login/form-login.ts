import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../../../../core/supabase/auth.service';
import { AuthModel } from '../../../../../features/usuario/dto/auth.dto';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogRef } from '@angular/material/dialog';
import { LoginModal } from '../login-modal';
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  selector: 'app-form-login',
  styleUrl: './form-login.scss',
  templateUrl: './form-login.html',
})
export class FormLogin {

  private authService = inject(AuthService);
  
  private modal = inject(MatDialogRef<LoginModal>);
  protected isLoading = signal(false);

  private formBuilder: FormBuilder = inject(FormBuilder);
  protected formulario = this.formBuilder.group({
    mail:["", [Validators.required]],
    contrasenia:["", Validators.required]
  })

  protected async enviar(): Promise<void>{
    this.isLoading.set(true);
    const usuario: AuthModel = 
    {
      email: this.formulario.value.mail!,
      password: this.formulario.value.contrasenia!
    }
    const datosCorrecto = await this.authService.loguear(usuario);
    if(datosCorrecto){
      this.modal.close();
    }
    else{
      this.formulario.controls.mail.setErrors({datosInvalidos:true});
      this.formulario.controls.contrasenia.setErrors({datosInvalidos:true})
    }
    this.isLoading.set(false);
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
  protected async accederComoClienteMenor13(){
    this.setearAccesosRapidos("marcos@cine.com", "marcos@cine.com")
  }
  protected async accederComoCliente17(){
    this.setearAccesosRapidos("cliente17@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente18(){
    this.setearAccesosRapidos("cliente18@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente19(){
    this.setearAccesosRapidos("alexandertito121@gmail.com", "Cine123!")
  }
  protected async accederComoCliente20(){
    this.setearAccesosRapidos("cliente20@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente21(){
    this.setearAccesosRapidos("cliente21@cinetito.com", "Cine123!")
  }
  
  protected async accederComoClienteMayorDe50(){
    this.setearAccesosRapidos("freddy@cinetito.com","Cine123!")
  }
  private async setearAccesosRapidos(mail:string, constrasenia:string){
    this.formulario.controls.mail.setValue(mail);
    this.formulario.controls.contrasenia.setValue(constrasenia);
    await this.enviar();
  }

}

