import { Component, inject, signal } from '@angular/core';
import { ClienteService } from '../../../features/gestion-usuarios/cliente/cliente.service';
import { Validators, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ColorOjosEnum } from '../../../features/gestion-usuarios/cliente/color-ojos.enum';
import { TipoSangreEnum } from '../../../features/gestion-usuarios/cliente/tipo-sangre.enum';
import { DatosCreacionCliente } from '../../../features/gestion-usuarios/cliente/dto/datos-creacion-cliente.dto';
import {MatInputModule} from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import { ModalInformacion } from '../../../shared/components/modal-informacion/modal-informacion';
import { ColorOjosPipe, TipoSangrePipe } from '../../../shared/pipes';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { MailOcupadoError } from '../../../core/errores-propios/mail-ocupado.error';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';

@Component({
  imports: [ColorOjosPipe, CargandoDirective, TipoSangrePipe, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, Cargando],
  selector: 'app-form-cliente',
  styleUrl: './registro.scss',
  templateUrl: './registro.html',
})
export class FormCliente {
  
  private readonly clienteS = inject(ClienteService)
  private readonly fb = inject(FormBuilder);

  protected coloresOjos = Object.values(ColorOjosEnum);
  protected tipoSangre = Object.values(TipoSangreEnum);
  
  protected isError = signal<string|null>(null);
  protected formularioInvalido = signal(false);
  protected isLoading = signal(false);
  protected mailOcupado = signal(false);
  
  
  protected readonly formCliente = this.fb.group({
    nombre: ["", Validators.required],
    apellido: ["", Validators.required],
    mail: ["", [Validators.required, Validators.email]],
    contrasenia:["", Validators.required],
    fechaNacimiento: ["", Validators.required],
    colorOjos: ["" as ColorOjosEnum, Validators.required],
    tipoSangre: ["" as TipoSangreEnum, Validators.required],
    diasVacaciones: [null as null|number,[Validators.required, Validators.min(0), Validators.max(365)]],
  })

  protected readonly controls = this.formCliente.controls;

  // Metodos

  protected async crearCliente(): Promise<void>{

    if(this.formCliente.invalid){
      this.formCliente.markAllAsTouched();
      return ;
    }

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
    
    try{
      this.isLoading.set(true);
      await this.clienteS.registrarse(clienteNuevo);
    }
    catch(error){
      if(error instanceof MailOcupadoError){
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
