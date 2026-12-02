import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TipoButacaService } from '../../../../features/butacas/butaca-tipo/tipo-butaca.service';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, Cargando, CargandoDirective],
  selector: 'app-modificacion-recargo-vip',
  styleUrl: './modificacion-recargo-vip.scss',
  templateUrl: './modificacion-recargo-vip.html',
})
export class ModificacionRecargoVip {

  private readonly tipoButacaService = inject(TipoButacaService);
  private readonly logService = inject(LogService);

  protected isLoading = signal(false);
  protected isUpdating = signal(false);

  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected formModificacionRecargo = this.fb.group(
    {
      recargo: [null as number|null, [Validators.required, Validators.min(0)]]
    })
  protected controlesFormulario = this.formModificacionRecargo.controls;


  protected async guardarModificacion(){

    if(this.formModificacionRecargo.invalid){
      this.formModificacionRecargo.markAllAsTouched();
      return;
    }

    try{
      this.isUpdating.set(true);
      await this.tipoButacaService.modificarRecargoVIP(this.controlesFormulario.recargo.value!);
      await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_RECARGO_VIP, `Recargo: $ ${this.controlesFormulario.recargo.value}`);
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
    try{
      this.isLoading.set(true);
      this.controlesFormulario.recargo.setValue(await this.tipoButacaService.getRecargoVIP());
    }
    finally{
      this.isLoading.set(false);
    }
  }
}
