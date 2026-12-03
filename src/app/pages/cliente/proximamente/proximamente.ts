import { Component, inject } from '@angular/core';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { MatIconModule } from '@angular/material/icon';
import { TarjetaPelicula } from '../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { SuscripcionPeliculaService } from '../../../features/pelicula/suscripcion-pelicula/suscripcion-pelicula.service';
import { UsuarioService } from '../../../features/gestion-usuarios/usuario/usuario.service';
import { RolUsuarioEnum } from '../../../features/gestion-usuarios/usuario/rol-usuario.enum';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { SuscripcionPushService } from '../../../features/suscripcion-push/suscripcion-push.service';
import { NotificacionesNoDisponiblesError } from '../../../core/errores-propios/notificaciones-no-disponibles.error';
import { RouterLink } from '@angular/router';
import { isPeliculaEnPreventa } from '../../../shared/helpers/fechas';
@Component({
  imports: [TarjetaPelicula, Cargando, CargandoDirective, MatIconModule, RouterLink],
  selector: 'app-proximamente',
  styleUrl: './proximamente.scss',
  templateUrl: './proximamente.html',
})
export class Proximamente {

  private readonly peliculaS = inject(PeliculaService);
  private readonly suscripcionPeliculaService = inject(SuscripcionPeliculaService);
  private readonly suscripcionPushService = inject(SuscripcionPushService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(SnackBarService);
  protected peliculasProximamente = signal<PeliculaModel[]|null>(null)
  protected isLoading = signal(false);
  private canal: RealtimeChannel|null = null

  protected idCliente = signal<string|null>(null);
  protected idsPeliculasSuscriptas = signal<string[]>([]);
  protected isLoadingSuscripcion = signal<string|null>(null);
  protected readonly isPeliculaEnPreventa = isPeliculaEnPreventa;


  private async cargarPeliculasProximamente(): Promise<void>{

    try{
      this.isLoading.set(true);
      const resultado = await this.peliculaS.getPeliculasProximamente();
      this.peliculasProximamente.set(resultado);
    }
    finally{
      this.isLoading.set(false);
    }

  }

  protected isSuscripto(pelicula: PeliculaModel): boolean {
    return this.idsPeliculasSuscriptas().includes(pelicula.id);
  }

  protected async clickSuscripcion(pelicula: PeliculaModel){

    const idCliente = this.idCliente();
    if(!idCliente){
      this.snackBar.error("Las notificaciones solo están disponibles para usuarios registrados");
      return;
    }

    this.isLoadingSuscripcion.set(pelicula.id);
    try{
      if(this.isSuscripto(pelicula)){
        await this.suscripcionPeliculaService.desuscribirse(pelicula.id, idCliente);
        this.idsPeliculasSuscriptas.update(ids => ids.filter(id => id !== pelicula.id));
        this.snackBar.exito(`Ya no vas a recibir notificaciones de ${pelicula.nombre}`);
      }
      else{
        try{
          await this.suscripcionPushService.registrarDispositivo(idCliente);
        }
        catch(error){
          this.snackBar.error(error instanceof NotificacionesNoDisponiblesError
            ? error.message
            : "Activá las notificaciones del navegador para que te avisemos");
          return;
        }
        await this.suscripcionPeliculaService.suscribirse(pelicula.id, idCliente);
        this.idsPeliculasSuscriptas.update(ids => [...ids, pelicula.id]);
        this.snackBar.exito(`Te vamos a avisar cuando ${pelicula.nombre} salga a la venta`);
      }
    }
    finally{
      this.isLoadingSuscripcion.set(null);
    }
  }


  async ngOnInit(){
    this.canal = this.peliculaS.suscribirseAPeliculas(()=>this.cargarPeliculasProximamente());
    await this.cargarPeliculasProximamente();

    const usuario = await this.usuarioService.getUserLogueado();
    if(usuario?.rol === RolUsuarioEnum.CLIENTE){
      this.idCliente.set(usuario.id);
      this.idsPeliculasSuscriptas.set(await this.suscripcionPeliculaService.getIdsPeliculasSuscriptas(usuario.id));
    }
  }


  ngOnDestroy(){
    if(this.canal){
      this.peliculaS.desuscribirse(this.canal!);
      this.canal = null;
    }

  }

}
