import { Component, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PeliculaModificacion, PeliculaVisualizacion } from '../../../../models/pelicula.model';
import { EstadoPeliculaEnum, EstadoPeliculaTextos } from '../../../../enums/estado-pelicula.enum';
import { MatInput } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { KeyValuePipe } from '@angular/common';
import { fechaProximamentePasada } from '../../../../validaciones/fechaPasada';
import { signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';
@Component({
  imports: [MatInput, MatSelectModule, MatFormFieldModule, KeyValuePipe, FormField, ReactiveFormsModule],
  selector: 'app-modificacion-pelicula',
  styleUrl: './modificacion-pelicula.scss',
  templateUrl: './modificacion-pelicula.html',
})
export class ModificacionPelicula {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private peliculaS = inject(PeliculaService);
  protected estados = EstadoPeliculaTextos;
  private peliculaAEditar:null|PeliculaVisualizacion = null

  protected isLoading = signal(false);
  protected fb = inject(FormBuilder);

  protected formularioEdicion = this.fb.group(
    {
      estado:[null as EstadoPeliculaEnum|null, Validators.required],
      fechaEstreno:[null as string | null, Validators.required]
    },
    {validators: fechaProximamentePasada})

  
  protected async modificarPelicula():Promise<void>{
    
    if(this.formularioEdicion.invalid){
      this.formularioEdicion.markAllAsTouched();
      return ;
    }

    const peliculaModificada:PeliculaModificacion = {
      id:this.peliculaAEditar!.id,
      estado_pelicula: this.formularioEdicion.controls.estado.value!,
      fecha_estreno: this.formularioEdicion.controls.fechaEstreno.value!
    }

    try{
      this.isLoading.set(true);
      await this.peliculaS.modificarPelicula(peliculaModificada);
    }
    finally{
      this.isLoading.set(false);
      this.salir();
    }

  }

  private async setearPeliAEditar(id:string):Promise<void>{

    try{
      this.isLoading.set(true);
      this.peliculaAEditar = await this.peliculaS.getPorID(id);
      this.formularioEdicion.controls.estado.setValue(this.peliculaAEditar.estado_pelicula);
      this.formularioEdicion.controls.fechaEstreno.setValue(this.peliculaAEditar.fecha_estreno);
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
    await this.setearPeliAEditar(id);    
  }
}
