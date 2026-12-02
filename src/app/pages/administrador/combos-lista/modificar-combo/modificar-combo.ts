import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CombosService } from '../../../../features/combos/combos.service';
import { CombosModel } from '../../../../features/combos/combos.model';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, Cargando, CargandoDirective],
  selector: 'app-modificar-combo',
  styleUrl: './modificar-combo.scss',
  templateUrl: './modificar-combo.html',
})
export class ModificarCombo {

  private readonly combosService = inject(CombosService);
  private readonly logService = inject(LogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected isLoading = signal(false);
  protected isUpdating = signal(false);
  protected combo = signal<CombosModel|null>(null);

  protected formModificacionCombo = this.fb.group(
    {
      precio: [null as number|null, [Validators.required, Validators.min(0)]]
    })
  protected controlesFormulario = this.formModificacionCombo.controls;


  protected async guardarModificacion(){

    const combo = this.combo();
    if(!combo){
      throw new Error("Combo es null");
    }

    if(this.formModificacionCombo.invalid){
      this.formModificacionCombo.markAllAsTouched();
      return;
    }

    try{
      this.isUpdating.set(true);
      await this.combosService.editarPrecioCombo(combo.id, this.controlesFormulario.precio.value!);
      await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_PRECIO_COMBO, `Combo: ${combo.nombre} · $ ${this.controlesFormulario.precio.value}`);
      this.salir();
    }
    finally{
      this.isUpdating.set(false);
    }
  }


  protected salir(){
    this.router.navigateByUrl("administrador/combos");
  }


  async ngOnInit(){

    const idCombo = this.route.snapshot.paramMap.get('id');

    if(!idCombo){
      throw new Error("El id del combo no puede ser null");
    }

    try{
      this.isLoading.set(true);
      const combo = await this.combosService.getPorId(idCombo);
      this.combo.set(combo);
      this.controlesFormulario.precio.setValue(combo.precio);
    }
    finally{
      this.isLoading.set(false);
    }
  }
}
