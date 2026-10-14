import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule, NonNullableFormBuilder } from '@angular/forms';
import { GeneroPeliculaEnum } from '../../../../enums/genero-pelicula.enum';
import { IdiomaEnum, idiomasTextos } from '../../../../enums/idioma.enum';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { ClasificacionPeliculasEnum } from '../../../../enums/clasificacion-peliculas.enum';
import { PeliculaCreacion } from '../../../../models/pelicula.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormField } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDialogContent } from '@angular/material/dialog';
import { clasificacionPeliculaTextos } from '../../../../enums/clasificacion-peliculas.enum';
import { generoPeliculaTexto } from '../../../../enums/genero-pelicula.enum';
import { KeyValuePipe } from '@angular/common';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { fechaPasada } from '../../../../validaciones/fechaPasada';
import { numeroEntero } from '../../../../validaciones/numeroEntero';
import { EstadoPeliculaEnum, EstadoPeliculaTextos } from '../../../../enums/estado-pelicula.enum';
import { Router } from '@angular/router';


@Component({
  imports: [ɵInternalFormsSharedModule, MatCheckboxModule,ReactiveFormsModule, MatFormField, MatSelectModule, MatInputModule, MatDialogContent, KeyValuePipe],
  selector: 'app-creacion-pelicula',
  styleUrl: './creacion-pelicula.scss',
  templateUrl: './creacion-pelicula.html',
})

export class CreacionPelicula {

  private readonly peliculaS = inject(PeliculaService);
  private router = inject(Router)

  protected clasificaciones = clasificacionPeliculaTextos;
  protected generos = generoPeliculaTexto;
  protected idiomas = idiomasTextos;
  protected formatos = TipoFormatoEnum;
  protected estados = EstadoPeliculaTextos;

  protected fb = inject(FormBuilder);
  protected isLoading = signal(false);

  protected urlImagenPrevia = signal<string|null>(null);

  
  protected formularioPeli = this.fb.group({
    nombre: ["",Validators.required,],
    sinopsis:["", Validators.required],
    file: [null as File|null, Validators.required],
    duracion:[null as number|null, [Validators.required, Validators.min(1), numeroEntero]],
    estado: [null as EstadoPeliculaEnum|null, Validators.required],
    clasificacion:[null as ClasificacionPeliculasEnum|null, Validators.required],
    generos: [[] as GeneroPeliculaEnum[], Validators.required],
    idiomas: [[] as IdiomaEnum[], Validators.required],
    formatos:[[] as TipoFormatoEnum[], Validators.required],
    fechaEstreno: [{ value: null as string | null, disabled: true}, [Validators.required ,fechaPasada]],
  })

  constructor (){
    this.formularioPeli.controls.estado.valueChanges.pipe(takeUntilDestroyed())
        .subscribe((estado) => {
            const fecha = this.formularioPeli.controls.fechaEstreno;
            if (estado === EstadoPeliculaEnum.PROXIMAMENTE) {
                fecha.enable();
            } else {
                fecha.reset();
                fecha.disable();
            }
        });
  }

  protected async crearPelicula(): Promise<void>{
    this.isLoading.set(true);

    if(this.formularioPeli.invalid) {
      this.formularioPeli.markAllAsTouched();
    }
    else{
      const controles = this.formularioPeli.controls
      const pelicula: PeliculaCreacion = {
        nombre: controles.nombre.value!,
        sinopsis: controles.sinopsis.value!,
        duracion: controles.duracion.value!,
        clasificacion: controles.clasificacion.value!,
        estado_pelicula: controles.estado.value!,
        fecha_estreno: controles.fechaEstreno.value!,
        generos: controles.generos.value!,
        idiomas: controles.idiomas.value!,
        formatos: controles.formatos.value!,
        file: controles.file.value!
      }
      await this.peliculaS.crear(pelicula);
      this.salir();
    }
    this.isLoading.set(false);
  }
  /* Metodo que se ejecuta cada vez que el usuario elige un archivo, */
  protected elegioArchivo(e: Event){
    const files = (e.target as HTMLInputElement).files!
    this.formularioPeli.controls.file.setValue(files[0]);
    this.formularioPeli.controls.file.markAsTouched();
    this.urlImagenPrevia.set(URL.createObjectURL(this.formularioPeli.controls.file.value!));
  }

  protected salir(){
    this.router.navigateByUrl("/administrador/peliculas");
  }

}
