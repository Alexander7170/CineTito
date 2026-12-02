import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { signal } from '@angular/core';
import { PeliculaUpdateActividad } from '../../../features/pelicula/pelicula/dto/pelicula-update-actividad.dto';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { ClasificacionPipe, DuracionPipe, RecortarTextoPipe, GeneroPipe, IdiomaPipe} from '../../../shared/pipes';
import { DatePipe } from '@angular/common';
import { RealtimeChannel } from '@supabase/supabase-js';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';
import { isFechaEstrenoFutura, isPeliculaEnPreventa, tienePreventa } from '../../../shared/helpers/fechas';
import { SuscripcionPushService } from '../../../features/suscripcion-push/suscripcion-push.service';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
@Component({
  imports: [DuracionPipe,ClasificacionPipe, DatePipe, RecortarTextoPipe, GeneroPipe,IdiomaPipe, RouterLink, Cargando, CargandoDirective],
  selector: 'app-peliculas',
  styleUrl: './peliculas.scss',
  templateUrl: './peliculas.html',
})
export class Peliculas {
  protected isLoading = signal(false);
  // id de la pelicula que se esta ocultando/mostrando (null si ninguna)
  protected isLoadingUpdateActividad = signal<string|null>(null);
  private readonly peliculaService = inject(PeliculaService);
  private readonly logService = inject(LogService);
  private readonly suscripcionPushService = inject(SuscripcionPushService);
  private readonly snackBar = inject(SnackBarService);
  protected isEnviandoAvisos = signal(false);
  protected peliculas = signal<PeliculaModel[]|null>(null);
  protected canalRealTime:RealtimeChannel| null = null


  protected async clickEnviarAvisos(){

    this.isEnviandoAvisos.set(true);
    try{
      const resultado = await this.suscripcionPushService.enviarAvisosDeVenta();
      if(resultado.peliculas === 0){
        this.snackBar.exito("No hay películas con la venta abierta para avisar");
      }
      else{
        this.snackBar.exito(`Se enviaron ${resultado.enviados} avisos de ${resultado.peliculas} película(s)`, 5);
      }
    }
    finally{
      this.isEnviandoAvisos.set(false);
    }
  }

  // Proximamente/Cartelera no se guarda en la base: sale de comparar la fecha de estreno con hoy
  protected getEstado(pelicula: PeliculaModel): string {
    if(!pelicula.activo){
      return "Oculta";
    }
    if(isPeliculaEnPreventa(pelicula)){
      return "Preventa";
    }
    if(isFechaEstrenoFutura(pelicula.fecha_estreno)){
      return tienePreventa(pelicula) ? "Próximamente" : "Próximamente · sin preventa";
    }
    return "En cartelera";
  }

  protected async clickCambiarActividad(pelicula: PeliculaModel):Promise<void>{
    this.isLoadingUpdateActividad.set(pelicula.id);

    const peliculaUpdate: PeliculaUpdateActividad = {activo: !pelicula.activo};

    await this.peliculaService.updateActividad(peliculaUpdate, pelicula.id);
    await this.logService.crearMiLog(AccionLogEnum.CAMBIAR_ACTIVIDAD_PELICULA, `Película: ${pelicula.nombre} · ${peliculaUpdate.activo ? "Mostrada" : "Oculta"}`);
    this.isLoadingUpdateActividad.set(null);
  }

  protected async actualizarPeliculas ():Promise<void>{

    this.peliculas.set(await this.peliculaService.getPelis());
  }

  async ngOnInit(){

    this.canalRealTime = this.peliculaService.suscribirseAPeliculas(()=>this.actualizarPeliculas());
    try {
      this.isLoading.set(true);
      await this.actualizarPeliculas();
    } finally {
    this.isLoading.set(false);
    }

  }

  ngOnDestroy(){
    if(this.canalRealTime){
      this.peliculaService.desuscribirse(this.canalRealTime);
      this.canalRealTime = null;
    }
  }

}
