import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FuncionService } from '../../../../features/funcion/funcion.service';
import { PeliculaVisualizacion } from '../../../../features/pelicula/dto/pelicula-visualizacion.dto';
import { TipoFormatoEnum } from '../../../../features/formato/tipo-formato.enum';
import { IdiomaEnum } from '../../../../shared/enums/idioma.enum';
import { Router } from '@angular/router';
import { PeliculaService } from '../../../../features/pelicula/pelicula.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { DatePipe } from '@angular/common';
import { IdiomaPipe } from '../../../../shared/pipes';
import { FuncionCreacionDTO } from '../../../../features/funcion/dto/funcion-creacion.dto';
import { FuncionSinSalaError } from '../../../../core/errores-propios/funcion-sin-sala.error';
import { getFechaFin, hoyTexto, isFechaEstrenoFutura } from '../../../../shared/helpers/fechas';
import { fechaPasada } from '../../../../shared/validaciones/fecha-pasada';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { LogService } from '../../../../features/log/log.service';
import { AccionLogEnum } from '../../../../features/log/accion-log.enum';
@Component({
  imports: [MatFormFieldModule, MatSelectModule, MatInput, ReactiveFormsModule, IdiomaPipe, DatePipe, Cargando],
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

  protected peliculas = signal<PeliculaVisualizacion[]|null>(null);
  protected etapaCreacion = signal<number>(1);
  protected formatosDisponibles = signal<TipoFormatoEnum[]|null>(null);
  protected idiomasDisponibles = signal<IdiomaEnum[]|null>(null);
  protected fechaMinima = signal<string>("");
  protected readonly isFechaEstrenoFutura = isFechaEstrenoFutura;

  protected isLoading = signal(false);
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
      dias: [[] as number[], Validators.required]
    })
  })
  protected controles = this.formCreacion.controls;
  protected controlsEtapa1 = this.controles.etapa1.controls
  protected controlsEtapa2 = this.controles.etapa2.controls;
  protected controlsEtapa3 = this.controles.etapa3.controls;


  protected cambiarEtapa(siguienteEtapa:number, grupoEtapaActual: FormGroup){
    if(grupoEtapaActual.invalid){
      grupoEtapaActual.markAllAsTouched();
      return;
    }
    if(this.etapaCreacion() === 1){
      this.setearDataFormPorPeli();
      this.controles.etapa2.reset();
      // Despues del reset (si no, lo borra): arranca en el primer dia permitido (estreno, o hoy si ya esta en cartelera)
      this.controlsEtapa2.fechaInicio.setValue(this.fechaMinima());
    }
    // La fecha hasta no puede ser anterior a la fecha de inicio elegida en la etapa 2
    if(this.etapaCreacion() === 2){
      this.controlsEtapa3.fechaHasta.setValidators([Validators.required, fechaPasada(this.controlsEtapa2.fechaInicio.value!)]);
      this.controlsEtapa3.fechaHasta.updateValueAndValidity();
      this.controles.etapa3.reset();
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
    this.formatosDisponibles.set(peliculaElegida.peliculaFormato.map(formato => formato.tipo_formato));

    // Ni antes del estreno ni antes de hoy: si la pelicula ya esta en cartelera, el minimo es hoy
    const hoy = hoyTexto();
    this.fechaMinima.set(peliculaElegida.fecha_estreno > hoy ? peliculaElegida.fecha_estreno : hoy);
    this.controlsEtapa2.fechaInicio.setValidators([Validators.required, fechaPasada(this.fechaMinima())]);
    this.controlsEtapa2.fechaInicio.updateValueAndValidity();
  }

  protected async crearFuncion(){

    if(this.formCreacion.controls.etapa2.invalid){
      this.formCreacion.markAllAsTouched();
      return ;
    }

    const pelicula = this.controles.etapa1.controls.pelicula.value!
    const fechaInicio = new Date(`${this.controlsEtapa2.fechaInicio.value!}T${this.controlsEtapa2.horario.value!}`);
    
    const fechaFin = getFechaFin(fechaInicio, pelicula.duracion);
    
    const funcion:FuncionCreacionDTO = {
      id_pelicula: pelicula.id,
      formato: this.controlsEtapa2.formato.value!,
      idioma: this.controlsEtapa2.idioma.value!,
      fecha_inicio: fechaInicio.toISOString(),
      fechaFinDate: fechaFin
    }

    try{
      this.isLoading.set(true);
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
      const pelicula = this.controles.etapa1.controls.pelicula.value!;
      await this.logService.crearMiLog(AccionLogEnum.CREAR_FUNCION, `Película: ${pelicula.nombre} · ${funciones.length} funciones desde ${this.controlsEtapa2.fechaInicio.value} hasta ${this.controlsEtapa3.fechaHasta.value}`);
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

      if(diasElegidos.includes(fecha.getDay())){
        const fechaFin = getFechaFin(fecha, pelicula.duracion);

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
