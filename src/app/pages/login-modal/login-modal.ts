import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthService } from '../../core/supabase/auth.service';
import { AuthModel } from '../../core/supabase/auth.dto';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../features/gestion-usuarios/usuario/usuario.service';
import { CargandoDirective } from '../../shared/directives/cargando.directive';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, RouterLink, MatDialogClose, CargandoDirective],
  selector: 'app-login-modal',
  styleUrl: './login-modal.scss',
  templateUrl: './login-modal.html',
})
export class LoginModal {

  private authService = inject(AuthService);
  private usuarioService = inject(UsuarioService) // Para obtener el rol para ir al respectivo home
  private modal = inject(MatDialogRef<LoginModal>);
  protected isLoading = signal(false);

  private formBuilder: FormBuilder = inject(FormBuilder);
  protected formulario = this.formBuilder.group({
    mail:["", [Validators.required]],
    contrasenia:["", Validators.required]
  })

  protected async enviar(): Promise<void>{

    if(this.formulario.invalid){
      this.formulario.markAllAsTouched();
      return ;
    }

    this.isLoading.set(true);
    const usuario: AuthModel = { email: this.formulario.value.mail!, password: this.formulario.value.contrasenia!}
    const idLogueado = await this.authService.loguearse(usuario);
    if(idLogueado){
      const rol = await this.usuarioService.getRolPorId(idLogueado);
      this.modal.close(rol);
    }
    else{
      this.formulario.controls.mail.setErrors({datosInvalidos:true});
      this.formulario.controls.contrasenia.setErrors({datosInvalidos:true})
    }
    this.isLoading.set(false);
  }

  protected async accederComoAdmin() {
    await this.setearAccesosRapidos("administrador@cinetito.com", "Cine123!");
  }
  protected async accederComoEmpleado() {
    await this.setearAccesosRapidos("empleado@cinetito.com", "Cine123!");
  }
  protected async accederComoCliente() {
    await this.setearAccesosRapidos("cliente@cinetito.com", "Cine123!");
  }
  protected async accederComoClienteMenor13(){
    await this.setearAccesosRapidos("marcos@cine.com", "marcos@cine.com")
  }
  protected async accederComoCliente17(){
    await this.setearAccesosRapidos("cliente17@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente18(){
    await this.setearAccesosRapidos("cliente18@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente19(){
    await this.setearAccesosRapidos("alexandertito121@gmail.com", "Cine123!")
  }
  protected async accederComoCliente20(){
    await this.setearAccesosRapidos("cliente20@cinetito.com", "Cine123!")
  }
  protected async accederComoCliente21(){
    await this.setearAccesosRapidos("cliente21@cinetito.com", "Cine123!")
  }

  protected async accederComoClienteMayorDe50(){
    await this.setearAccesosRapidos("freddy@cinetito.com","Cine123!")
  }

  protected async accederComoGestor(){
    await this.setearAccesosRapidos("maria@tito.com","Cine123!")
  }

  protected async accederComoAdministradorConRol(mail: string){
    await this.setearAccesosRapidos(mail, "Cine123!")
  }
  
  private async setearAccesosRapidos(mail:string, constrasenia:string){
    this.formulario.controls.mail.setValue(mail);
    this.formulario.controls.contrasenia.setValue(constrasenia);
    await this.enviar();
  }

}
