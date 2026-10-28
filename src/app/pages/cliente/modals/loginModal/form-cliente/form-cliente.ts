import { Component, inject, signal } from '@angular/core';
import { ClienteService } from '../../../../../services/usuarios/cliente.service';
import { Validators, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ColorOjosEnum } from '../../../../../enums/color-ojos.enum';
import { TipoSangreEnum } from '../../../../../enums/tipo_sangre.enum';
import { DatosCreacionCliente } from '../../../../../models/usuarios/cliente.model';
import {MatInputModule} from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import { MatDialogRef } from '@angular/material/dialog';
import { LoginModal } from '../loginModal';
import { UsuarioService } from '../../../../../services/usuarios/usuario.service';
import { ColorOjosPipe, TipoSangrePipe } from '../../../../../pipes';
import { Cargando } from '../../../../../components/cargando/cargando';
@Component({
  imports: [ColorOjosPipe, TipoSangrePipe, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, Cargando],
  selector: 'app-form-cliente',
  styleUrl: './form-cliente.scss',
  templateUrl: './form-cliente.html',
})
export class FormCliente {
  
  protected coloresOjos = Object.values(ColorOjosEnum);
  protected tipoSangre = Object.values(TipoSangreEnum);

  protected formularioInvalido = signal(false);
  protected isLoading = signal(false);
  protected mailOcupado = signal(false);
  private modalActual = inject(MatDialogRef<LoginModal>);
  
  private clienteS = inject(ClienteService)
  private usuarioS = inject(UsuarioService);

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

  protected async crearCliente(): Promise<void>{
    if(this.formCliente.invalid){
      this.formCliente.markAllAsTouched();
      return ;
    }

    this.isLoading.set(true);
    const controles = this.formCliente.controls;

    const clienteNuevo:DatosCreacionCliente = 
    {
      nombre:controles.nombre.value!,
      apellido: controles.apellido.value!,
      mail: controles.mail.value!,
      contrasenia: controles.contrasenia.value!,
      fecha_nacimiento: controles.fechaNacimiento.value!,
      color_ojos: controles.colorOjos.value!,
      tipo_sangre: controles.tipoSangre.value!,
      dias_vacaciones: controles.diasVacaciones.value!
    }
    this.mailOcupado.set(await this.usuarioS.estaMailOcupado(clienteNuevo.mail));
    
    if(!this.mailOcupado()){  
      await this.clienteS.crear(clienteNuevo);
      this.modalActual.close()
    }
    controles.mail.setErrors({mailOcupado: true})
    controles.mail.markAsTouched;
    this.isLoading.set(false);
  }



}
