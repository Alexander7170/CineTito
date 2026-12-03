import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { GeneroPeliculaEnum } from '../../../../features/pelicula/pelicula-genero/genero-pelicula.enum';
import { IdiomaEnum } from '../../../../shared/enums/idioma.enum';
import { TipoFormatoEnum } from '../../../../features/formato/tipo-formato.enum';
import { PeliculaService } from '../../../../features/pelicula/pelicula/pelicula.service';
import { ClasificacionPeliculasEnum } from '../../../../features/pelicula/pelicula/clasificacion-peliculas.enum';
import { PeliculaCreacion } from '../../../../features/pelicula/pelicula/dto/pelicula-creacion.dto';
import { MatFormField } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { DatePipe } from '@angular/common';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { fechaPasada } from '../../../../shared/validaciones/fecha-pasada';
import { numeroEntero } from '../../../../shared/validaciones/numero-entero';
import { ActivatedRoute, Router } from '@angular/router';
import { PropuestaPeliculaService } from '../../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { PropuestaPeliculaTabla } from '../../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.tabla';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';
import { ClasificacionPipe, GeneroPipe, IdiomaPipe } from '../../../../shared/pipes';
import { PeliculaFormatoCreacion } from '../../../../features/pelicula/pelicula-formato/dto/pelicula-formato-creacion.dto';
import { hoyTexto, isFechaEstrenoFutura } from '../../../../shared/helpers/fechas';


@Component({
  imports: [MatCheckboxModule,ReactiveFormsModule, MatFormField, MatSelectModule, MatInputModule,Cargando, CargandoDirective, DatePipe, GeneroPipe, IdiomaPipe, ClasificacionPipe],
  selector: 'app-creacion-pelicula',
  styleUrl: './creacion-pelicula.scss',
  templateUrl: './creacion-pelicula.html',
  host: { '(document:paste)': 'pegoImagen($event)' },
})

export class CreacionPelicula {

  private readonly peliculaS = inject(PeliculaService);
  private router = inject(Router)
  private route = inject(ActivatedRoute);
  private logService = inject(LogService);
  private readonly propuestaPeliculaService = inject(PropuestaPeliculaService);

  protected propuesta = signal<PropuestaPeliculaTabla|null>(null);

  protected readonly clasificaciones = Object.values(ClasificacionPeliculasEnum);
  protected readonly generos = Object.values(GeneroPeliculaEnum);
  protected readonly idiomas = Object.values(IdiomaEnum);
  protected readonly formatos = Object.values(TipoFormatoEnum);

  protected fb = inject(FormBuilder);
  protected isLoading = signal(false);

  protected urlImagenPrevia = signal<string|null>(null);

  
  protected paso = signal(1);

  protected formularioPeli = this.fb.group({

    pasoUno:this.fb.group({

      nombre: ["",Validators.required,],
      sinopsis:["", Validators.required],
      file: [null as File|null, Validators.required],
      duracion:[null as number|null, [Validators.required, Validators.min(1), numeroEntero]],
      clasificacion:[null as ClasificacionPeliculasEnum|null, Validators.required],
      generos: [[] as GeneroPeliculaEnum[], Validators.required],
      idiomas: [[] as IdiomaEnum[], Validators.required],
      formatos:[[] as TipoFormatoEnum[], Validators.required],

    }),

    pasoDos: this.fb.group({

      esProximamente: [null as boolean|null, Validators.required],
      fechaEstreno: [{value: null as string|null, disabled: true}, [Validators.required, fechaPasada()]],
      tienePreventa: [{value: false, disabled: true}],
      preciosPreventa: this.fb.array<FormControl<number|null>>([]),
      
    })

  })
  protected controlesPasoUno = this.formularioPeli.controls.pasoUno.controls;
  protected controlesPasoDos = this.formularioPeli.controls.pasoDos.controls;

  protected clickIrAPasoDos(){
    if(this.formularioPeli.controls.pasoUno.invalid){
      this.formularioPeli.controls.pasoUno.markAllAsTouched();
      return;
    }
    // Si volvio al paso uno y cambio los formatos, los precios se arman de nuevo
    const precios = this.controlesPasoDos.preciosPreventa;
    precios.clear();
    this.controlesPasoUno.formatos.value!.forEach(() =>
      precios.push(this.fb.control<number|null>(null, [Validators.required, Validators.min(1)])));
    this.actualizarCamposPasoDos();
    this.paso.set(2);
  }

  protected actualizarCamposPasoDos(){
    const {esProximamente, fechaEstreno, tienePreventa, preciosPreventa} = this.controlesPasoDos;

    if(esProximamente.value){
      fechaEstreno.enable();
      tienePreventa.enable();
    }
    else{
      fechaEstreno.disable();
      tienePreventa.disable();
    }

    if(esProximamente.value && tienePreventa.value){
      preciosPreventa.enable();
    }
    else{
      preciosPreventa.disable();
    }
  }

  // La venta abre 7 dias antes del estreno; si el estreno esta mas cerca, abre hoy
  protected inicioPreventa(): Date{
    const inicio = new Date(`${this.controlesPasoDos.fechaEstreno.value}T00:00`);
    inicio.setDate(inicio.getDate() - 7);
    return inicio < new Date() ? new Date() : inicio;
  }

  protected async crearPelicula(): Promise<void>{

    const {esProximamente, fechaEstreno, tienePreventa, preciosPreventa} = this.controlesPasoDos;

    // fechaPasada deja pasar hoy, pero una pelicula proximamente tiene que estrenarse despues de hoy
    if(esProximamente.value && fechaEstreno.value && !isFechaEstrenoFutura(new Date(`${fechaEstreno.value}T00:00`))){
      fechaEstreno.setErrors({noEsFutura: true});
    }

    if(this.formularioPeli.invalid) {
      this.formularioPeli.markAllAsTouched();
      return ;
    }

    const controles = this.controlesPasoUno;
    const textoEstreno = esProximamente.value ? fechaEstreno.value! : hoyTexto();

    const pelicula: PeliculaCreacion = {
      nombre: controles.nombre.value!,
      sinopsis: controles.sinopsis.value!,
      duracion: controles.duracion.value!,
      clasificacion: controles.clasificacion.value!,
      activo: true,
      fecha_estreno: new Date(`${textoEstreno}T00:00`).toISOString(),
      generos: controles.generos.value!,
      idiomas: controles.idiomas.value!,
      file: controles.file.value!,
      vistas: 0
    }

    const conPreventa = esProximamente.value && tienePreventa.value;
    const formatos: PeliculaFormatoCreacion[] = controles.formatos.value!.map((formato, i) => ({
      tipo_formato: formato,
      precio_preventa: conPreventa ? preciosPreventa.at(i).value! : undefined
    }));

    this.isLoading.set(true);
    await this.peliculaS.crear(pelicula, formatos);
    await this.logService.crearMiLog(AccionLogEnum.CREAR_PELICULA, `Película: ${pelicula.nombre} · Estreno: ${textoEstreno}`);
    const propuesta = this.propuesta();
    if(propuesta){
      await this.propuestaPeliculaService.aceptar(propuesta.id);
      await this.logService.crearMiLog(AccionLogEnum.ACEPTAR_PROPUESTA, `Propuesta: ${propuesta.titulo} · Película creada: ${pelicula.nombre}`);
    }
    this.isLoading.set(false);
    this.salir();
  }

  async ngOnInit(){
    const idPropuesta = this.route.snapshot.queryParamMap.get("propuesta");
    if(!idPropuesta) return;

    const propuesta = await this.propuestaPeliculaService.getPorId(idPropuesta);
    this.propuesta.set(propuesta);
    this.controlesPasoUno.nombre.setValue(propuesta.titulo);
    this.controlesPasoUno.sinopsis.setValue(propuesta.descripcion);
  }

  /* Metodo que se ejecuta cada vez que el usuario elige un archivo, */
  protected elegioArchivo(e: Event){
    const files = (e.target as HTMLInputElement).files!
    this.controlesPasoUno.file.setValue(files[0]);
    this.controlesPasoUno.file.markAsTouched();
    this.urlImagenPrevia.set(URL.createObjectURL(this.controlesPasoUno.file.value!));
  }

  /* Metodo que se ejecuta cuando el usuario pega (Ctrl+V) una imagen en la pagina */
  protected pegoImagen(e: ClipboardEvent){
    for (const item of e.clipboardData!.items) {
      if (item.type.startsWith('image/')) {
        this.controlesPasoUno.file.setValue(item.getAsFile());
        this.controlesPasoUno.file.markAsTouched();
        this.urlImagenPrevia.set(URL.createObjectURL(this.controlesPasoUno.file.value!));
        return;
      }
    }
  }
  protected accesoRapido(){
    const valorAleatorio = Math.random().toString().slice(2,8);
    this.controlesPasoUno.nombre.setValue(valorAleatorio);
    this.controlesPasoUno.formatos.setValue([TipoFormatoEnum.DOS_D]);
    this.controlesPasoUno.clasificacion.setValue(ClasificacionPeliculasEnum.SIN_RESTRICCION);
    this.controlesPasoUno.sinopsis.setValue("SINOPSIS GENERADA POR ACCESO RAPIDO");
    this.controlesPasoUno.generos.setValue([GeneroPeliculaEnum.DOCUMENTAL, GeneroPeliculaEnum.MUSICAL]);
    this.controlesPasoUno.duracion.setValue(180);
    this.controlesPasoUno.idiomas.setValue([IdiomaEnum.CASTELLANO])
  }

  protected salir(){
    this.router.navigateByUrl("/administrador/peliculas");
  }

}
