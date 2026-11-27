import { Component, inject, signal } from '@angular/core';
import { ClienteService } from '../../../../../features/cliente/cliente.service';
import { Validators, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ColorOjosEnum } from '../../../../../features/cliente/color-ojos.enum';
import { TipoSangreEnum } from '../../../../../features/cliente/tipo-sangre.enum';
import { DatosCreacionCliente } from '../../../../../features/cliente/dto/datos-creacion-cliente.dto';
import {MatInputModule} from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ModalInformacion } from '../../../../../shared/components/modal-informacion/modal-informacion';
import { LoginModal } from '../login-modal';
import { UsuarioService } from '../../../../../features/usuario/usuario.service';
import { ColorOjosPipe, TipoSangrePipe } from '../../../../../shared/pipes';
import { Cargando } from '../../../../../shared/components/cargando/cargando';
import { MailOcupado } from '../../../../../core/errores-propios/mail-ocupado.error';@Component({
  imports: [ColorOjosPipe, TipoSangrePipe, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, Cargando],
  selector: 'app-form-cliente',
  styleUrl: './form-cliente.scss',
  templateUrl: './form-cliente.html',
})
export class FormCliente {
  
  private clienteS = inject(ClienteService)

  protected coloresOjos = Object.values(ColorOjosEnum);
  protected tipoSangre = Object.values(TipoSangreEnum);
  protected isError = signal<string|null>(null);
  protected formularioInvalido = signal(false);
  protected isLoading = signal(false);
  protected mailOcupado = signal(false);
  private modalActual = inject(MatDialogRef<LoginModal>);
  private modal = inject(MatDialog);
  
  

  private fb = inject(FormBuilder);
  protected formCliente = this.fb.group({
    nombre: ["", Validators.required],
    apellido: ["", Validators.required],
    mail: ["", [Validators.required, Validators.email]],
    contrasenia:["", Validators.required],
    fechaNacimiento: ["", Validators.required],
    colorOjos: ["" as ColorOjosEnum, Validators.required],
    tipoSangre: ["" as TipoSangreEnum, Validators.required],
    diasVacaciones: [null as null|number,[Validators.required, Validators.min(0), Validators.max(365)]],
  })
  protected controls = this.formCliente.controls;

  protected async crearCliente(): Promise<void>{

    const clienteNuevo:DatosCreacionCliente = 
    {
      nombre:this.controls.nombre.value!,
      apellido: this.controls.apellido.value!,
      mail: this.controls.mail.value!,
      contrasenia: this.controls.contrasenia.value!,
      fecha_nacimiento: this.controls.fechaNacimiento.value!,
      color_ojos: this.controls.colorOjos.value!,
      tipo_sangre: this.controls.tipoSangre.value!,
      dias_vacaciones: this.controls.diasVacaciones.value!
    }
    

    if(this.formCliente.invalid){
      this.formCliente.markAllAsTouched();
      return ;
    }
    try{
      this.isLoading.set(true);
      await this.clienteS.crear(clienteNuevo);
      this.modalActual.close()
      this.modal.open(ModalInformacion, {data: "¡Te registraste correctamente! Te regalamos un cupón de descuento para tu primera compra."});
    }
    catch(error){
      if(error instanceof MailOcupado){
        this.controls.mail.setErrors({mailOcupado: true})
        this.controls.mail.markAsTouched;
      }
      else{
        throw error;
      }
    }
    finally{
      this.isLoading.set(false);
    }
  }



}
