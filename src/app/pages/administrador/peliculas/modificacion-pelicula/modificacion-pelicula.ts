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
import { fechaPasada } from '../../../../validaciones/fechaPasada';
import { signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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

  protected formularioEdicion = this.fb.group({
    estado:[null as EstadoPeliculaEnum|null, Validators.required],
    fechaEstreno:[{ value: null as string | null, disabled: true}, [Validators.required, fechaPasada]]
  })

  
  public async modificarPelicula():Promise<void>{
    
    if(this.formularioEdicion.invalid){
      console.error("Formulario invalido");
      return ;
    }
    const estado = this.formularioEdicion.controls.estado.value!;
    const fechaEstreno = this.formularioEdicion.controls.fechaEstreno.value;
    console.log(estado);
    const peliculaModificada:PeliculaModificacion = {
      id:this.peliculaAEditar!.id,
      estado_pelicula: estado,
      fecha_estreno: fechaEstreno
    }
    await this.peliculaS.modificarPelicula(peliculaModificada);
    this.salir();
  }


  public salir(){
    this.router.navigateByUrl("administrador/peliculas");
  }

  async ngOnInit(){
    this.isLoading.set(true);
    const id = this.route.snapshot.paramMap.get('id');
    if(!id){
      console.error("El id no puede ser null");
      return ;
    }
    this.peliculaAEditar = await this.peliculaS.getPorID(id);
    if(!this.peliculaAEditar){
      console.error("La pelicula no puede ser null");
      return;
    }
    this.formularioEdicion.controls.estado.setValue(this.peliculaAEditar.estado_pelicula);
    this.formularioEdicion.controls.fechaEstreno.setValue(this.peliculaAEditar.fecha_estreno);
    this.isLoading.set(false);
  }

  constructor (){
    this.formularioEdicion.controls.estado.valueChanges.pipe(takeUntilDestroyed())
        .subscribe((estado) => {
            const fecha = this.formularioEdicion.controls.fechaEstreno;
            if (estado === EstadoPeliculaEnum.PROXIMAMENTE) {
                fecha.enable();
            } else {
                fecha.disable();
            }
    });
  }
}
