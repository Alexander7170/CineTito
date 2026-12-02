import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { PeliculaService } from '../../../../features/pelicula/pelicula/pelicula.service';
import { LogService } from '../../../../features/gestion-log/log.service';
import { SnackBarService } from '../../../../shared/services/snack-bar.service';
import { PeliculaUpdate } from '../../../../features/pelicula/pelicula/dto/pelicula-update.dto';
import { PeliculaModel } from '../../../../features/pelicula/pelicula/pelicula.model';
import { ClasificacionPeliculasEnum } from '../../../../features/pelicula/pelicula/clasificacion-peliculas.enum';
import { GeneroPeliculaEnum } from '../../../../features/pelicula/pelicula-genero/genero-pelicula.enum';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
import { ClasificacionPipe, GeneroPipe } from '../../../../shared/pipes';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { esFormatoUUIDCorrecto } from '../../../../shared/helpers/verificar-formato-uuid';
import { IdNoExiste } from '../../../../core/errores-propios/id-no-existe.error';

@Component({
  imports: [ReactiveFormsModule, MatInputModule, MatSelectModule, MatFormFieldModule, ClasificacionPipe, GeneroPipe, Cargando, CargandoDirective],
  selector: 'app-modificacion-pelicula',
  styleUrl: './modificacion-pelicula.scss',
  templateUrl: './modificacion-pelicula.html',
  host: { '(document:paste)': 'pegoImagen($event)' },
})
export class ModificacionPelicula {

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly peliculaService = inject(PeliculaService);
  private readonly logService = inject(LogService);
  private readonly snackBar = inject(SnackBarService);

  protected readonly clasificaciones = Object.values(ClasificacionPeliculasEnum);
  protected readonly generos = Object.values(GeneroPeliculaEnum);

  protected isLoadingPage = signal(true);
  protected isLoadingUpdate = signal(false);
  protected urlPrevia = signal<string|null>(null);
  protected peliculaAModificar = signal<PeliculaModel|null>(null);

  // A diferencia de la creacion, el poster no es obligatorio: si no se elige uno nuevo, queda el que estaba
  protected formModificacion = this.fb.group({
    nombre: ["", Validators.required],
    sinopsis: ["", Validators.required],
    clasificacion: [null as ClasificacionPeliculasEnum|null, Validators.required],
    generos: [[] as GeneroPeliculaEnum[], Validators.required],
    file: [null as File|null],
  })
  protected formControls = this.formModificacion.controls;


  protected salir(){
    this.router.navigateByUrl("/administrador/peliculas");
  }

  protected async clickModificarPelicula():Promise<void>{

    if(this.formModificacion.invalid){
      this.formModificacion.markAllAsTouched();
      return;
    }

    const camposAEditar: PeliculaUpdate = {
      nombre: this.formControls.nombre.value!,
      sinopsis: this.formControls.sinopsis.value!,
      clasificacion: this.formControls.clasificacion.value!,
    }

    this.isLoadingUpdate.set(true);
    await this.peliculaService.update(camposAEditar, this.formControls.generos.value!, this.peliculaAModificar()!.id,
      this.formControls.file.value, this.peliculaAModificar()!.url_img);
    await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_PELICULA, `Película: ${camposAEditar.nombre}`);
    this.isLoadingUpdate.set(false);
    this.snackBar.exito("Película modificada con éxito");
    this.salir();
  }

  protected elegioArchivo(e: Event){
    const files = (e.target as HTMLInputElement).files!
    this.formControls.file.setValue(files[0]);
    this.urlPrevia.set(URL.createObjectURL(files[0]));
  }

  protected pegoImagen(e: ClipboardEvent){
    for (const item of e.clipboardData!.items) {
      if (item.type.startsWith('image/')) {
        this.formControls.file.setValue(item.getAsFile());
        this.urlPrevia.set(URL.createObjectURL(item.getAsFile()!));
        return;
      }
    }
  }

  async ngOnInit(){

    const id = this.route.snapshot.paramMap.get("id");

    if(!id || !esFormatoUUIDCorrecto(id)){
      this.salir();
      return;
    }

    try{
      const pelicula = await this.peliculaService.getPorID(id);

      this.formControls.nombre.setValue(pelicula.nombre);
      this.formControls.sinopsis.setValue(pelicula.sinopsis);
      this.formControls.clasificacion.setValue(pelicula.clasificacion);
      this.formControls.generos.setValue(pelicula.generos);
      this.urlPrevia.set(pelicula.url_img);
      this.peliculaAModificar.set(pelicula);
      this.isLoadingPage.set(false);
    }
    catch(error){
      if(error instanceof IdNoExiste){
        this.salir();
        return;
      }
      throw error;
    }
  }

}
