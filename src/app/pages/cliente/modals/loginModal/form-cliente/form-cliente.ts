import { Component, inject } from '@angular/core';
import { ClienteService } from '../../../../../services/usuarios/cliente.service';
import { NonNullableFormBuilder, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule } from '@angular/forms';
import { ColorOjosEnum } from '../../../../../enums/color-ojos.enum';
import { TipoSangreEnum } from '../../../../../enums/tipo_sangre.enum';
import { DatosCreacionCliente } from '../../../../../models/usuarios/cliente.model';
import { Router } from '@angular/router';
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-cliente',
  styleUrl: './form-cliente.scss',
  templateUrl: './form-cliente.html',
})
export class FormCliente {

  private clienteS = inject(ClienteService)
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router)

  protected formCliente = this.fb.group({
    nombre: ["marcos", Validators.required],
    apellido: ["pereira", Validators.required],
    mail: ["marcos@gmail.com", [Validators.required, Validators.email]],
    contrasenia:["123456", Validators.required],
    fechaNacimiento: ["2020/01/12", Validators.required],
    colorOjos: [ColorOjosEnum.AZUL as ColorOjosEnum, Validators.required],
    tipoSangre: [TipoSangreEnum.A_NEGATIVO as TipoSangreEnum, Validators.required],
    diasVacaciones: [1 ,Validators.required],
  })

  protected async crearCliente(): Promise<void>{
    
    const controles = this.formCliente.controls;
    const clienteNuevo:DatosCreacionCliente = 
    {
      nombre:controles.nombre.value,
      apellido: controles.apellido.value,
      mail: controles.mail.value,
      contrasenia: controles.contrasenia.value,
      fecha_nacimiento: controles.fechaNacimiento.value,
      color_ojos: controles.colorOjos.value,
      tipo_sangre: controles.tipoSangre.value,
      dias_vacaciones: controles.diasVacaciones.value
    }
    const funciono = await this.clienteS.crear(clienteNuevo);
    if(funciono){
      this.router.navigateByUrl("cliente/home")
    }
    
  }

}
