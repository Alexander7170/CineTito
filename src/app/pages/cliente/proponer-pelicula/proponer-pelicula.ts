import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { AuthService } from '../../../core/supabase/auth.service';
import { PropuestaPeliculaService } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { PropuestaPendienteError } from '../../../core/errores-propios/propuesta-pendiente.error';
import { SnackBarService } from '../../../shared/services/snack-bar.service';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, CargandoDirective],
  selector: 'app-proponer-pelicula',
  styleUrl: './proponer-pelicula.scss',
  templateUrl: './proponer-pelicula.html',
})
export class ProponerPelicula {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly propuestaPeliculaService = inject(PropuestaPeliculaService);
  private readonly snackBar = inject(SnackBarService);

  protected isEnviando = signal(false);

  protected formPropuesta = this.fb.group({
    titulo: ["", [Validators.required, Validators.maxLength(100)]],
    descripcion: ["", [Validators.required, Validators.maxLength(500)]],
    motivo: ["", [Validators.required, Validators.maxLength(500)]],
  });
  protected controlesFormulario = this.formPropuesta.controls;


  protected async enviarPropuesta(){

    if(this.formPropuesta.invalid){
      this.formPropuesta.markAllAsTouched();
      return;
    }

    const idCliente = await this.authService.getIdUserLogueado();

    this.isEnviando.set(true);
    try{
      await this.propuestaPeliculaService.proponer({
        titulo: this.controlesFormulario.titulo.value!.trim(),
        descripcion: this.controlesFormulario.descripcion.value!.trim(),
        motivo: this.controlesFormulario.motivo.value!.trim(),
      }, idCliente!);
      this.snackBar.exito("¡Gracias! Tu propuesta quedó en revisión", 5);
    }
    catch(error){
      if(!(error instanceof PropuestaPendienteError)) throw error;
      this.snackBar.error(error.message, 5);
    }
    finally{
      this.isEnviando.set(false);
    }
    this.router.navigateByUrl("/cliente/mis-propuestas");
  }

  protected volver(){
    this.router.navigateByUrl("/cliente/cartelera");
  }

}
