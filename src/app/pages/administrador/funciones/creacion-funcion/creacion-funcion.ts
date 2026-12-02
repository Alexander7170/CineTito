import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FuncionService } from '../../../../features/funcion/funcion.service';
import { PeliculaModel } from '../../../../features/pelicula/pelicula/pelicula.model';
import { TipoFormatoEnum } from '../../../../features/formato/tipo-formato.enum';
import { IdiomaEnum } from '../../../../shared/enums/idioma.enum';
import { Router } from '@angular/router';
import { PeliculaService } from '../../../../features/pelicula/pelicula/pelicula.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { DatePipe } from '@angular/common';
import { IdiomaPipe } from '../../../../shared/pipes';
import { FuncionCreacionDTO } from '../../../../features/funcion/dto/funcion-creacion.dto';
import { FuncionSinSalaError } from '../../../../core/errores-propios/funcion-sin-sala.error';
import { convertirFechaATexto, getFechaFin, hoyTexto, isFechaEstrenoFutura } from '../../../../shared/helpers/fechas';
import { fechaPasada } from '../../../../shared/validaciones/fecha-pasada';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
@Component({
  imports: [MatFormFieldModule, MatSelectModule, MatInput, ReactiveFormsModule, IdiomaPipe, DatePipe, Cargando, CargandoDirective],
  selector: 'app-creacion-funcion',
  styleUrl: './creacion-funcion.scss',
  templateUrl: './creacion-funcion.html',
})
export class CreacionFuncion {

  private funcionService = inject(FuncionService);
  private peliculaService = inject(PeliculaService);
  private router = inject(Router);
  private fb = inject(FormBuilder)
  private logService = inject(LogService);

  protected peliculas = signal<PeliculaModel[]|null>(null);
  protected etapaCreacion = signal<number>(1);
  protected formatosDisponibles = signal<TipoFormatoEnum[]|null>(null);
  protected idiomasDisponibles = signal<IdiomaEnum[]|null>(null);
  protected fechaMinima = signal<string>("");
  protected readonly isFechaEstrenoFutura = isFechaEstrenoFutura;

  protected isLoading = signal(false);
  protected isLoadingCreacion = signal(false);
  protected huboErrorFuncionSinSala = signal(false);

  protected readonly diasSemana = [
    { numero: 1, texto: 'Lunes' },
    { numero: 2, texto: 'Martes' },
    { numero: 3, texto: 'Miércoles' },
    { numero: 4, texto: 'Jueves' },
    { numero: 5, texto: 'Viernes' },
    { numero: 6, texto: 'Sábado' },
    { numero: 0, texto: 'Domingo' },
  ];

  // Etapa 1: que se proyecta. Etapa 2: cuando (y opcionalmente, la repeticion en varios dias)
  protected formCreacion = this.fb.group({
    etapa1:this.fb.group({
      pelicula: [null as null|PeliculaModel, Validators.required],
      formato:[null as null|TipoFormatoEnum, Validators.required],
      idioma: [null as null|IdiomaEnum, Validators.required],
    }),
    etapa2:this.fb.group({
      fechaInicio:["", Validators.required],
      horario: ["",Validators.required]
    }),
    repeticion: this.fb.group({
      fechaHasta: ["", Validators.required],
      dias: [[] as number[], Validators.required]
    })
  })
  protected controles = this.formCreacion.controls;
  protected controlsEtapa1 = this.controles.etapa1.controls
  protected controlsEtapa2 = this.controles.etapa2.controls;
  protected controlsRepeticion = this.controles.repeticion.controls;


  protected cambiarEtapa(siguienteEtapa:number, grupoEtapaActual: FormGroup){
    if(grupoEtapaActual.invalid){
      grupoEtapaActual.markAllAsTouched();
      return;
    }
    this.etapaCreacion.set(siguienteEtapa);
  }

  protected volverEtapaAtras(){
    if(this.etapaCreacion()>1){
      this.etapaCreacion.set(this.etapaCreacion()-1);
    }
    else{
      throw new Error("No se puede ir una etapa anterior a la etapa 1");
    }
  }
  // Se llama al elegir la pelicula: lo que se habia elegido para la pelicula anterior ya no sirve
  protected setearDataFormPorPeli(){

    const peliculaElegida =  this.controles.etapa1.controls.pelicula.value!;
    this.idiomasDisponibles.set(peliculaElegida.idiomas);
    this.formatosDisponibles.set(peliculaElegida.formatosDisponibles.map(formato => formato.formato));
    this.controlsEtapa1.formato.reset();
    this.controlsEtapa1.idioma.reset();
    this.controles.etapa2.reset();
    this.controles.repeticion.reset();

    // Ni antes del estreno ni antes de hoy: si la pelicula ya esta en cartelera, el minimo es hoy
    const hoy = new Date()
    this.fechaMinima.set(convertirFechaATexto(peliculaElegida.fecha_estreno > hoy ? peliculaElegida.fecha_estreno : hoy));
    this.controlsEtapa2.fechaInicio.setValidators([Validators.required, fechaPasada(this.fechaMinima())]);
    // Despues del reset (si no, lo borra): arranca en el primer dia permitido
    this.controlsEtapa2.fechaInicio.setValue(this.fechaMinima());
  }

  protected async crearFuncion(){

    // Solo la etapa 2: los campos de repeticion son opcionales y no tienen que marcar error
    if(this.controles.etapa2.invalid){
      this.controles.etapa2.markAllAsTouched();
      return ;
    }

    const pelicula = this.controles.etapa1.controls.pelicula.value!
    const fechaInicio = new Date(`${this.controlsEtapa2.fechaInicio.value!}T${this.controlsEtapa2.horario.value!}`);

    const fechaFin = getFechaFin(fechaInicio, pelicula.duracion);

    const funcion:FuncionCreacionDTO = {
      id_pelicula: pelicula.id,
      formato: this.controlsEtapa1.formato.value!,
      idioma: this.controlsEtapa1.idioma.value!,
      fecha_inicio: fechaInicio.toISOString(),
      fechaFinDate: fechaFin
    }

    try{
      this.isLoadingCreacion.set(true);
      await this.funcionService.crearFunciones([funcion]);
      await this.logService.crearMiLog(AccionLogEnum.CREAR_FUNCION, `Película: ${pelicula.nombre} · ${funcion.formato} · ${fechaInicio.toLocaleString("es-AR")}`);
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
      this.isLoadingCreacion.set(false);
    }
  }


  protected async crearFunciones(){

    // La fecha hasta no puede ser anterior a la fecha de inicio (que se puede haber cambiado en esta misma etapa)
    this.controlsRepeticion.fechaHasta.setValidators([Validators.required, fechaPasada(this.controlsEtapa2.fechaInicio.value!)]);
    this.controlsRepeticion.fechaHasta.updateValueAndValidity();

    if(this.formCreacion.invalid){
      this.formCreacion.markAllAsTouched();
      return ;
    }
    const funciones = this.calcularFunciones();
    try{
      this.isLoadingCreacion.set(true);
      await this.funcionService.crearFunciones(funciones);
      const pelicula = this.controles.etapa1.controls.pelicula.value!;
      await this.logService.crearMiLog(AccionLogEnum.CREAR_FUNCION, `Película: ${pelicula.nombre} · ${funciones.length} funciones desde ${this.controlsEtapa2.fechaInicio.value} hasta ${this.controlsRepeticion.fechaHasta.value}`);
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
      this.isLoadingCreacion.set(false)
    }
  }


  protected calcularFunciones():FuncionCreacionDTO[]{

    const pelicula = this.controles.etapa1.controls.pelicula.value!;
    const diasElegidos = this.controlsRepeticion.dias.value!;

    // Arranca en la fecha y horario de la etapa 2 y avanza de a un día hasta la fecha límite (inclusive)
    const fecha = new Date(`${this.controlsEtapa2.fechaInicio.value!}T${this.controlsEtapa2.horario.value!}`);
    const fechaHasta = new Date(`${this.controlsRepeticion.fechaHasta.value!}T23:59`);

    const funciones: FuncionCreacionDTO[] = [];

    while(fecha <= fechaHasta){

      if(diasElegidos.includes(fecha.getDay())){
        const fechaFin = getFechaFin(fecha, pelicula.duracion);

        funciones.push({
          id_pelicula: pelicula.id,
          formato: this.controlsEtapa1.formato.value!,
          idioma: this.controlsEtapa1.idioma.value!,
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
      const hoy = new Date();
      const anio = hoy.getFullYear();
      const mes = String(hoy.getMonth() + 1).padStart(2, '0');
      const dia = String(hoy.getDate()).padStart(2, '0');
      const hora = String(hoy.getHours()).padStart(2,"0");
      const minutos = String(hoy.getMinutes()).padStart(2,"0");
      this.controlsEtapa2.fechaInicio.setValue(`${anio}-${mes}-${dia}`);
      this.controlsEtapa2.horario.setValue(`${hora}:${minutos}`);
    }
    finally{
      this.isLoading.set(false);
    }
  }

}
