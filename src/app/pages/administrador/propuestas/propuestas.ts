import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { PropuestaPeliculaService } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { PropuestaPeliculaModel } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.model';
import { ModalService } from '../../../shared/services/modal.service';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';

@Component({
  imports: [Cargando, CargandoDirective, DatePipe],
  selector: 'app-propuestas',
  styleUrl: './propuestas.scss',
  templateUrl: './propuestas.html',
})
export class Propuestas {

  private readonly propuestaPeliculaService = inject(PropuestaPeliculaService);
  private readonly modalService = inject(ModalService);
  private readonly snackBar = inject(SnackBarService);
  private readonly logService = inject(LogService);
  private readonly router = inject(Router);

  protected isLoadingPage = signal(true);
  protected isLoadingRechazo = signal<string|null>(null);
  protected propuestas = signal<PropuestaPeliculaModel[]>([]);


  protected clickAceptar(propuesta: PropuestaPeliculaModel){
    this.router.navigate(["/administrador/peliculas/creacion"], { queryParams: { propuesta: propuesta.id } });
  }

  protected async clickRechazar(propuesta: PropuestaPeliculaModel){

    const confirmo = await this.modalService.confirmar(`¿Rechazar la propuesta "${propuesta.titulo}"?`);
    if(!confirmo) return;

    this.isLoadingRechazo.set(propuesta.id);
    try{
      await this.propuestaPeliculaService.rechazar(propuesta.id);
      await this.logService.crearMiLog(AccionLogEnum.RECHAZAR_PROPUESTA, `Propuesta: ${propuesta.titulo} · Cliente: ${propuesta.mailCliente}`);
      this.propuestas.update(propuestas => propuestas.filter(p => p.id !== propuesta.id));
      this.snackBar.exito(`Propuesta "${propuesta.titulo}" rechazada`);
    }
    finally{
      this.isLoadingRechazo.set(null);
    }
  }

  async ngOnInit(){
    this.propuestas.set(await this.propuestaPeliculaService.getPendientes());
    this.isLoadingPage.set(false);
  }

}
