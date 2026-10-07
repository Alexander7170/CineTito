import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule, NonNullableFormBuilder } from '@angular/forms';
import { GeneroPeliculaEnum } from '../../../../enums/genero-pelicula.enum';
import { IdiomaEnum } from '../../../../enums/idioma.enum';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { ClasificacionPeliculasEnum } from '../../../../enums/clasificacion-peliculas.enum';
import { PeliculaModel } from '../../../../models/pelicula.model';
@Component({
  imports: [ɵInternalFormsSharedModule, ReactiveFormsModule],
  selector: 'app-creacion-pelicula',
  styleUrl: './creacion-pelicula.scss',
  templateUrl: './creacion-pelicula.html',
})

export class CreacionPelicula {

  private readonly peliculaS = inject(PeliculaService);
  protected fb = inject(NonNullableFormBuilder); // asi los campos nunca pueden ser null a menos que yo lo diga
  protected formulario = this.fb.group({
    nombre: ["Mano",Validators.required,],
    sinopsis:["MAnito", Validators.required],
    duracion:[2, [Validators.required, Validators.min(1)]],
    clasificacion: [ClasificacionPeliculasEnum.SIN_RESTRICCION, Validators.required],
    estaOculto: [false],
    fechaEstreno: ["2020/12/02", Validators.required],
    generos: [[GeneroPeliculaEnum.ACCION] as GeneroPeliculaEnum[], Validators.required],
    idiomas: [[IdiomaEnum.CASTELLANO] as IdiomaEnum[], Validators.required],
    formatos:[[TipoFormatoEnum.DOS_D] as TipoFormatoEnum[], Validators.required],
    poster: [null as File | null, Validators.required]
  })

  protected async crearPelicula(): Promise<void>{

    const controles = this.formulario.controls
    const poster = controles.poster.value;
    if(!poster){
      console.error("El poste no puede ser null");
      console.log("ASDSAD")
      return ;
    }

    const pelicula: PeliculaModel = {

      nombre: controles.nombre.value,
      sinopsis: controles.sinopsis.value,
      duracion: controles.duracion.value,
      clasificacion: controles.clasificacion.value,
      esta_oculto: controles.estaOculto.value,
      fecha_estreno: controles.fechaEstreno.value,
      generos: controles.generos.value,
      idiomas: controles.idiomas.value,
      formatos: controles.formatos.value
    }

    await this.peliculaS.crear(pelicula, poster);
  }

  protected abrioSelectorDeFiles(e: Event){
    const files = (e.target as HTMLInputElement).files!
    if(files.length === 0){
      return ;
    }
    this.formulario.controls.poster.setValue(files[0]);
  }

}
