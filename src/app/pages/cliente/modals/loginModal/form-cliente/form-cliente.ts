import { Component, inject } from '@angular/core';
import { ClienteService } from '../../../../../services/usuarios/cliente.service';
import { FormBuilder, Validators } from '@angular/forms';
import { ColorOjosEnum } from '../../../../../enums/color-ojos.enum';
import { TipoSangreEnum } from '../../../../../enums/tipo_sangre.enum';

@Component({
  imports: [],
  selector: 'app-form-cliente',
  styleUrl: './form-cliente.scss',
  templateUrl: './form-cliente.html',
})
export class FormCliente {

  private clienteS = inject(ClienteService)
  private fb = inject(FormBuilder);
  
  private formCliente = this.fb.group({
    nombre: ["marcos", Validators.required],
    apellido: ["pereira", Validators.required],
    mail: ["marcos", [Validators.required, Validators.email]],
    contrasenia:["123", Validators.required],
    fechaNacimiento: ["2020/01/12", Validators.required],
    colorOjos: [ColorOjosEnum.AZUL as ColorOjosEnum, Validators.required],
    tipoSangre: [TipoSangreEnum.A_NEGATIVO as TipoSangreEnum, Validators.required],
    diasVacaciones: [1 ,Validators.required],
  })


}
