import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule } from '@angular/forms';
import { GeneroPeliculaEnum } from '../../../../enums/genero-pelicula.enum';
import { IdiomaEnum } from '../../../../enums/idioma.enum';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { ClasificacionPeliculasEnum } from '../../../../enums/clasificacion-peliculas.enum';
import { PeliculaCreacion } from '../../../../models/pelicula.model';
import { MatFormField } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { KeyValuePipe } from '@angular/common';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { fechaProximamentePasada } from '../../../../validaciones/fechaPasada';
import { numeroEntero } from '../../../../validaciones/numeroEntero';
import { EstadoPeliculaEnum } from '../../../../enums/estado-pelicula.enum';
import { Router } from '@angular/router';
import { Cargando } from '../../../../components/cargando/cargando';
import { LogService } from '../../../../services/log.service';
import { AccionLogEnum } from '../../../../enums/accion-log.enum';
import { ClasificacionPipe, EstadoPeliculaPipe, GeneroPipe, IdiomaPipe } from '../../../../pipes';


@Component({
  imports: [MatCheckboxModule,ReactiveFormsModule, MatFormField, MatSelectModule, MatInputModule,Cargando, KeyValuePipe, GeneroPipe, IdiomaPipe, ClasificacionPipe, EstadoPeliculaPipe],
  selector: 'app-creacion-pelicula',
  styleUrl: './creacion-pelicula.scss',
  templateUrl: './creacion-pelicula.html',
  host: { '(document:paste)': 'pegoImagen($event)' },
})

export class CreacionPelicula {

  private readonly peliculaS = inject(PeliculaService);
  private router = inject(Router)
  private logService = inject(LogService);

  protected readonly clasificaciones = Object.values(ClasificacionPeliculasEnum);
  protected readonly generos = Object.values(GeneroPeliculaEnum);
  protected readonly idiomas = Object.values(IdiomaEnum);
  protected readonly formatos = TipoFormatoEnum;
  protected readonly estados = Object.values(EstadoPeliculaEnum);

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
    fechaEstreno: [null as string | null, Validators.required],
  },{validators:fechaProximamentePasada})

  protected async crearPelicula(): Promise<void>{

    if(this.formularioPeli.invalid) {
      this.formularioPeli.markAllAsTouched();
      return ;
    }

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

    try{
      this.isLoading.set(true);
      await this.peliculaS.crear(pelicula);
      await this.logService.crearMiLog(AccionLogEnum.CREAR_PELICULA, `Película: ${pelicula.nombre} · Estado: ${new EstadoPeliculaPipe().transform(pelicula.estado_pelicula)}`);
    }
    finally{
      this.isLoading.set(false);
      this.salir();
    }
  }

  protected cambioEstado():void{
    const controles = this.formularioPeli.controls;
    if (controles.estado.value === EstadoPeliculaEnum.EN_CARTELERA) {
        controles.fechaEstreno.setValue(this.hoyTexto());
        controles.fechaEstreno.disable();
    }
    else {
      controles.fechaEstreno.enable();
    }
}

  private hoyTexto(): string {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

  /* Metodo que se ejecuta cada vez que el usuario elige un archivo, */
  protected elegioArchivo(e: Event){
    const files = (e.target as HTMLInputElement).files!
    this.formularioPeli.controls.file.setValue(files[0]);
    this.formularioPeli.controls.file.markAsTouched();
    this.urlImagenPrevia.set(URL.createObjectURL(this.formularioPeli.controls.file.value!));
  }

  /* Metodo que se ejecuta cuando el usuario pega (Ctrl+V) una imagen en la pagina */
  protected pegoImagen(e: ClipboardEvent){
    for (const item of e.clipboardData!.items) {
      if (item.type.startsWith('image/')) {
        this.formularioPeli.controls.file.setValue(item.getAsFile());
        this.formularioPeli.controls.file.markAsTouched();
        this.urlImagenPrevia.set(URL.createObjectURL(this.formularioPeli.controls.file.value!));
        return;
      }
    }
  }

  protected salir(){
    this.router.navigateByUrl("/administrador/peliculas");
  }

}
