import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CuponService } from '../../../../features/gestion-cupones/cupon/cupon.service';
import { TipoCuponesEnum } from '../../../../features/gestion-cupones/cupon/tipo-cupones.enum';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { TipoCuponPipe } from '../../../../shared/pipes';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, Cargando, CargandoDirective, TipoCuponPipe],
  selector: 'app-modificacion-cupon',
  styleUrl: './modificacion-cupon.scss',
  templateUrl: './modificacion-cupon.html',
})
export class ModificacionCupon {

  private readonly cuponService = inject(CuponService);
  private readonly logService = inject(LogService);

  protected isLoading = signal(true);
  protected isUpdating = signal(false);
  protected tipoCupon = signal<TipoCuponesEnum|null>(null);

  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected formModificacionCupon = this.fb.group(
    {
      descuento: [null as number|null, [Validators.required, Validators.min(0), Validators.max(100)]]
    })
  protected controlesFormulario = this.formModificacionCupon.controls;


  protected async guardarModificacion(){

    if(this.formModificacionCupon.invalid){
      this.formModificacionCupon.markAllAsTouched();
      return;
    }

    this.isUpdating.set(true);
    await this.cuponService.updateDescuentoCupon(this.tipoCupon()!, this.controlesFormulario.descuento.value!);
    await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_CUPON, `Cupón: ${new TipoCuponPipe().transform(this.tipoCupon()!)} ·Descuento: ${this.controlesFormulario.descuento.value}%`);
    this.salir();
  }


  protected salir(){
    this.router.navigateByUrl("administrador/valores-formatos")
  }


  async ngOnInit(){

    const cuponDelURL = this.route.snapshot.paramMap.get('cupon');

    if(!cuponDelURL){
      throw new Error("El cupon no puede ser null");
    }

    if(!Object.values(TipoCuponesEnum).includes(cuponDelURL as TipoCuponesEnum)){
      throw new Error("No es un tipo de cupon valido");
    }

    const cupon = await this.cuponService.getCuponPorTipo(cuponDelURL as TipoCuponesEnum);
    this.tipoCupon.set(cupon.tipo);
    this.controlesFormulario.descuento.setValue(cupon.descuento);
    this.isLoading.set(false);
  }
}
