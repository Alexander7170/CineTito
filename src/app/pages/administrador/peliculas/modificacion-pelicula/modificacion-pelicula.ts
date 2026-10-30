import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PeliculaModificacion } from '../../../../models/pelicula.model';
import { EstadoPeliculaEnum } from '../../../../enums/estado-pelicula.enum';
import { MatInput } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { KeyValuePipe } from '@angular/common';
import { fechaProximamentePasada } from '../../../../validaciones/fechaPasada';
import { signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { Cargando } from '../../../../components/cargando/cargando';
import { EstadoPeliculaPipe } from '../../../../pipes';
import { LogService } from '../../../../services/log.service';
import { AccionLogEnum } from '../../../../enums/accion-log.enum';
@Component({
  imports: [MatInput, MatSelectModule, MatFormFieldModule, KeyValuePipe, ReactiveFormsModule, Cargando, EstadoPeliculaPipe],
  selector: 'app-modificacion-pelicula',
  styleUrl: './modificacion-pelicula.scss',
  templateUrl: './modificacion-pelicula.html',
})
export class ModificacionPelicula {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private peliculaS = inject(PeliculaService);
  private logService = inject(LogService);
  protected estados = Object.values(EstadoPeliculaEnum);
  // Solo para el detalle del log
  private nombrePelicula = "";

  protected isLoading = signal(false);
  protected isIdInvalid = signal(false);
  protected fb = inject(FormBuilder);

  protected formularioEdicion = this.fb.group(
    {
      idPelicula:["", Validators.required],
      estado:[null as EstadoPeliculaEnum|null, Validators.required],
      fechaEstreno:[null as string | null, Validators.required]
    },{validators: fechaProximamentePasada})

  protected controles = this.formularioEdicion.controls;
  

  protected async modificarPelicula():Promise<void>{
    
    if(this.formularioEdicion.invalid){
      this.formularioEdicion.markAllAsTouched();
      return ;
    }

    const peliculaModificada:PeliculaModificacion = {
      id:this.controles.idPelicula.value!,
      estado_pelicula: this.formularioEdicion.controls.estado.value!,
      fecha_estreno: this.formularioEdicion.controls.fechaEstreno.value!
    }

    try{
      this.isLoading.set(true);
      await this.peliculaS.modificarPelicula(peliculaModificada);
      await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_PELICULA, `Película: ${this.nombrePelicula} · Estado: ${new EstadoPeliculaPipe().transform(peliculaModificada.estado_pelicula!)} · Estreno: ${peliculaModificada.fecha_estreno}`);
      this.salir();
    }
    finally{
      this.isLoading.set(false);
    }
    
  }


  public salir(){
    this.router.navigateByUrl("administrador/peliculas");
  }


  async ngOnInit(){

    //Se obtiene el parametro de la ruta
    const id = this.route.snapshot.paramMap.get('id');
    if(!id){
      throw new Error("El id no puede ser null")
    }

    try{
      this.isLoading.set(true);
      const pelicula = await this.peliculaS.getPorID(id);

      if(!pelicula){
        this.isIdInvalid.set(true);
        return ;
      }

      this.controles.idPelicula.setValue(pelicula.id);
      this.nombrePelicula = pelicula.nombre;
      this.controles.estado.setValue(pelicula.estado_pelicula);
      this.controles.fechaEstreno.setValue(pelicula.fecha_estreno);
    }
    finally{
      this.isLoading.set(false);
    }  
  }
}
