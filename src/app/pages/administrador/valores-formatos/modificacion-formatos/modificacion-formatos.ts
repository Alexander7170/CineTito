import { Component, inject, signal } from '@angular/core';
import { FormatoService } from '../../../../features/formato/formato.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormatoModel } from '../../../../features/formato/formato.model';
import { ActivatedRoute, Router } from '@angular/router';
import { TipoFormatoEnum } from '../../../../features/formato/tipo-formato.enum';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { numeroEntero } from '../../../../shared/validaciones/numero-entero';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, Cargando, CargandoDirective],
  selector: 'app-modificacion-formatos',
  styleUrl: './modificacion-formatos.scss',
  templateUrl: './modificacion-formatos.html',
})
export class ModificacionFormatos {
  
  private readonly formatoService = inject(FormatoService);
  private readonly logService = inject(LogService);

  protected isLoading = signal(false);
  protected isUpdating = signal(false);

  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected formModificacionFormato = this.fb.group(
    {
      tipoFormato: [null as null|TipoFormatoEnum,Validators.required],
      precio: [null as number|null, [Validators.required, Validators.min(0)]],
      puntos: [null as number|null, [Validators.required, Validators.min(0),numeroEntero]]
    })
  protected controlesFormulario = this.formModificacionFormato.controls;


  private setDatosFormulario(formatoModel: FormatoModel){

    this.controlesFormulario.precio.setValue(formatoModel.precio);
    this.controlesFormulario.puntos.setValue(formatoModel.puntos);
    this.controlesFormulario.tipoFormato.setValue(formatoModel.tipo);
  }


  protected async guardarModificacion(){
    
    if(this.formModificacionFormato.invalid){
      this.formModificacionFormato.markAsTouched;
      return;
    }
    const formatoModificado:FormatoModel = {
        tipo: this.controlesFormulario.tipoFormato.value!,
        precio: this.controlesFormulario.precio.value!,
        puntos: this.controlesFormulario.puntos.value!}

    try{
      this.isUpdating.set(true);
      await this.formatoService.modificarFormato(formatoModificado);
      await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_FORMATO, `Formato: ${formatoModificado.tipo} · $ ${formatoModificado.precio} · ${formatoModificado.puntos} pts`);
      this.salir()
    }
    finally{
      this.isUpdating.set(false);
    }
  }


  protected salir(){
    this.router.navigateByUrl("administrador/valores-formatos")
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
      const formatoModel = await this.formatoService.getDatosPorFormato(formatoDelURL as TipoFormatoEnum);
      this.setDatosFormulario(formatoModel);
    }
    finally{
      this.isLoading.set(false);
    }
  }
}
