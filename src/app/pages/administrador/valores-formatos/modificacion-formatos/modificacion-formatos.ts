import { Component, inject, signal } from '@angular/core';
import { FormatoService } from '../../../../services/formato.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormatoModel } from '../../../../models/formato.model';
import { ActivatedRoute } from '@angular/router';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput],
  selector: 'app-modificacion-formatos',
  styleUrl: './modificacion-formatos.scss',
  templateUrl: './modificacion-formatos.html',
})
export class ModificacionFormatos {
  
  private readonly formatoService = inject(FormatoService);
  protected isLoading = signal(false);
  private route = inject(ActivatedRoute);

  private fb = inject(FormBuilder);
  protected formModificacionFormato = this.fb.group(
    {
      tipoFormato: ["",Validators.required],
      precio: [null as number|null, [Validators.required, Validators.min(0)]],
      puntos: [null as number|null, [Validators.required, Validators.min(0)]]
    })
  
  private setDatosFormulario(formatoModel: FormatoModel){
    
    const controles = this.formModificacionFormato.controls;

    controles.precio.setValue(formatoModel.precio);
    controles.puntos.setValue(formatoModel.puntos);
    controles.tipoFormato.setValue(formatoModel.tipo);
  }

  async ngOnInit(){

    const formatoDelURL = this.route.snapshot.paramMap.get('formato');
    
    if(!formatoDelURL){
      throw new Error("El formato no puede ser null");
    }

    if(!Object.values(TipoFormatoEnum).includes(formatoDelURL as TipoFormatoEnum)){
      throw new Error("No es un tipo de formato valido");
    }

    try{
      this.isLoading.set(true);
      const formatoModel = await this.formatoService.getDatosFormato(formatoDelURL as TipoFormatoEnum);
      this.setDatosFormulario(formatoModel);
    }
    finally{
      this.isLoading.set(false);
    }
  }
}
