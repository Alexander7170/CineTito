import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { ReseniaService } from '../../../features/resenia/resenia.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { ReseniaCreacion } from '../../../features/resenia/dto/resenia-creacion.dto';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';

@Component({
  imports: [ReactiveFormsModule, MatInput, MatFormFieldModule, Cargando, CargandoDirective],
  selector: 'app-resenia',
  styleUrl: './resenia.scss',
  templateUrl: './resenia.html',
})
export class Resenia {

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly peliculaService = inject(PeliculaService);
  private readonly reseniaService = inject(ReseniaService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(SnackBarService);

  protected readonly estrellas = [1, 2, 3, 4, 5];
  protected isLoadingPage = signal(true);
  protected isLoadingCreate = signal(false);
  protected pelicula = signal<PeliculaModel|null>(null);

  protected formResenia = this.fb.group({
    calificacion: [0, Validators.min(1)],
    comentario: ["", [Validators.required, Validators.maxLength(200)]],
  })
  protected formControls = this.formResenia.controls;


  protected elegirCalificacion(estrella: number){
    this.formControls.calificacion.setValue(estrella);
    this.formControls.calificacion.markAsTouched();
  }

  protected salir(){
    this.router.navigateByUrl("cliente/mis-peliculas");
  }

  protected async clickCrearResenia(){

    if(this.formResenia.invalid){
      this.formResenia.markAllAsTouched();
      return;
    }

    const resenia: ReseniaCreacion = {
      id_cliente: (await this.authService.getIdUserLogueado())!,
      id_pelicula: this.pelicula()!.id,
      calificacion: this.formControls.calificacion.value!,
      comentario: this.formControls.comentario.value!,
    }

    this.isLoadingCreate.set(true);
    await this.reseniaService.crear(resenia);
    this.isLoadingCreate.set(false);
    this.snackBar.exito("Reseña creada con éxito");
    this.salir();
  }

  async ngOnInit(){

    const idPelicula = this.route.snapshot.paramMap.get("id");

    if(!idPelicula){
      this.salir();
      return;
    }

    this.pelicula.set(await this.peliculaService.getPorID(idPelicula));
    this.isLoadingPage.set(false);
  }

}
