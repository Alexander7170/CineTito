import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FuncionService } from '../../../../services/funcion.service';
import { PeliculaVisualizacion } from '../../../../models/pelicula.model';
import { TipoFormatoEnum } from '../../../../enums/tipo-formato.enum';
import { IdiomaEnum } from '../../../../enums/idioma.enum';
import {ActivatedRoute, Router } from '@angular/router';
import { PeliculaService } from '../../../../services/peliculas/pelicula.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { DatePipe, KeyValuePipe } from '@angular/common';
import { MatCheckbox } from '@angular/material/checkbox';
import { IdiomaPipe } from '../../../../pipes';
import {  DiasSemanaEnum } from '../../../../enums/dias-semana.enum';
import { DiasSemanaPipe } from '../../../../pipes/dias-semana-pipe';
import { FuncionCreacionDTO } from '../../../../models/funcion.model';
import { FuncionSinSalaError } from '../../../../erroresPropios/FuncionSinSala';
@Component({
  imports: [MatFormFieldModule, MatSelectModule, MatInput, ReactiveFormsModule, IdiomaPipe, MatCheckbox, DiasSemanaPipe, KeyValuePipe, DatePipe],
  selector: 'app-creacion-funcion',
  styleUrl: './creacion-funcion.scss',
  templateUrl: './creacion-funcion.html',
})
export class CreacionFuncion {

  private funcionService = inject(FuncionService);
  private peliculaService = inject(PeliculaService);
  private router = inject(Router);
  private fb = inject(FormBuilder)

  protected peliculas = signal<PeliculaVisualizacion[]|null>(null);
  protected etapaCreacion = signal<number>(1);
  protected formatosDisponibles = signal<TipoFormatoEnum[]|null>(null);
  protected idiomasDisponibles = signal<IdiomaEnum[]|null>(null);

  protected isLoading = signal(false);
  protected huboErrorFuncionSinSala = signal(false);

  protected diasSemana = DiasSemanaEnum

  protected formCreacion = this.fb.group({
    etapa1:this.fb.group({pelicula: [null as null|PeliculaVisualizacion, Validators.required]}),
    etapa2:this.fb.group({
      formato:[null as null|TipoFormatoEnum, Validators.required],
      idioma: [null as null|IdiomaEnum, Validators.required],
      fechaInicio:["", Validators.required],
      horario: ["",Validators.required]
    }),
    etapa3: this.fb.group({
      fechaHasta: ["", Validators.required],
      dias: [[] as DiasSemanaEnum[], Validators.required]
    })
  })
  protected controles = this.formCreacion.controls;
  protected controlsEtapa2 = this.controles.etapa2.controls;
  protected controlsEtapa3 = this.controles.etapa3.controls;

  // El índice coincide con Date.getDay(): 0 = domingo, 1 = lunes, ..., 6 = sábado
  private readonly diasPorNumero: DiasSemanaEnum[] = [
    DiasSemanaEnum.DOMINGO,
    DiasSemanaEnum.LUNES,
    DiasSemanaEnum.MARTES, 
    DiasSemanaEnum.MIERCOLES,
    DiasSemanaEnum.JUEVES,
    DiasSemanaEnum.VIERNES,
    DiasSemanaEnum.SABADO,
  ];


  protected cambiarEtapa(siguienteEtapa:number, grupoEtapaActual: FormGroup){
    if(grupoEtapaActual.invalid){
      grupoEtapaActual.markAllAsTouched();
      return;
    }
    if(this.etapaCreacion() === 1){
      this.setearDataFormPorPeli();
    }
    this.etapaCreacion.set(siguienteEtapa);
  }

  protected volverEtapaAtras(){
    if(this.etapaCreacion()>0){
      this.etapaCreacion.set(this.etapaCreacion()-1);
    }
    else{
      throw new Error("No se puede ir una etapa anterior a la etapa 1");
    }
  }


  private setearDataFormPorPeli(){

    const peliculaElegida =  this.controles.etapa1.controls.pelicula.value!;
    this.idiomasDisponibles.set(peliculaElegida.idioma);
    this.formatosDisponibles.set(peliculaElegida.tipo_formato);
    
  }


  protected async crearFuncion(){

    if(this.formCreacion.controls.etapa2.invalid){
      this.formCreacion.markAllAsTouched();
      return ;
    }

    const pelicula = this.controles.etapa1.controls.pelicula.value!
    const fechaInicio = new Date(`${this.controlsEtapa2.fechaInicio.value!}T${this.controlsEtapa2.horario.value!}`);
    const fechaFin = new Date(fechaInicio);

    fechaFin.setMinutes(fechaFin.getMinutes() + 30 + pelicula.duracion);
    
    const funcion:FuncionCreacionDTO = {
      id_pelicula: pelicula.id,
      formato: this.controlsEtapa2.formato.value!,
      idioma: this.controlsEtapa2.idioma.value!,
      fecha_inicio: fechaInicio.toISOString(),
      fechaFinDate: fechaFin
    }

    try{
      this.isLoading.set(true);
      await this.funcionService.crearUnaFuncion(funcion);
      this.salir()
    }
    catch(error){
      if(error instanceof FuncionSinSalaError){
        this.huboErrorFuncionSinSala.set(true);
      }
      else{
        throw error;
      }
      
    }
    finally{
      this.isLoading.set(false);
    }
  }

  protected async crearFunciones(){
    if(this.formCreacion.invalid){
      this.formCreacion.markAllAsTouched();
      return ;
    }
    const funciones = this.calcularFunciones();
    try{
      this.isLoading.set(true);
      await this.funcionService.crearFunciones(funciones);
      this.salir()
    }
    catch(error){
      if(error instanceof FuncionSinSalaError){
        this.huboErrorFuncionSinSala.set(true);
      }
      else{
        throw error;
      }
    }
    finally{
      this.isLoading.set(false)
    }
  }

  protected calcularFunciones():FuncionCreacionDTO[]{

    const pelicula = this.controles.etapa1.controls.pelicula.value!;
    const diasElegidos = this.controlsEtapa3.dias.value!;

    // Arranca en la fecha y horario de la etapa 2 y avanza de a un día hasta la fecha límite (inclusive)
    const fecha = new Date(`${this.controlsEtapa2.fechaInicio.value!}T${this.controlsEtapa2.horario.value!}`);
    const fechaHasta = new Date(`${this.controlsEtapa3.fechaHasta.value!}T23:59`);

    const funciones: FuncionCreacionDTO[] = [];

    while(fecha <= fechaHasta){

      if(diasElegidos.includes(this.diasPorNumero[fecha.getDay()])){
        const fechaFin = new Date(fecha);
        fechaFin.setMinutes(fechaFin.getMinutes() + 30 + pelicula.duracion);

        funciones.push({
          id_pelicula: pelicula.id,
          formato: this.controlsEtapa2.formato.value!,
          idioma: this.controlsEtapa2.idioma.value!,
          fecha_inicio: fecha.toISOString(),
          fechaFinDate: fechaFin
        });
      }

      fecha.setDate(fecha.getDate() + 1);
    }
    return funciones;
  }

  
  protected salir(){
    this.router.navigateByUrl("administrador/funciones");
  }

  async ngOnInit(){

    try{
      this.isLoading.set(true);
      this.peliculas.set(await this.peliculaService.getPeliculasNoOcultas());
    }
    finally{
      this.isLoading.set(false);
    }
  }

}
