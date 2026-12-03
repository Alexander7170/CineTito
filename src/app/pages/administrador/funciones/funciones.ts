import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { FuncionModel } from '../../../features/funcion/funcion.model';
import { ModalService } from '../../../shared/services/modal.service';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';
import { FuncionYaCanceladaError } from '../../../core/errores-propios/funcion-ya-cancelada.error';
import { FuncionYaTerminoError } from '../../../core/errores-propios/funcion-ya-termino.error';
import { SuscripcionPushService } from '../../../features/suscripcion-push/suscripcion-push.service';

@Component({
  imports: [HorarioPipe, DatePipe, IdiomaPipe, RouterLink, Cargando, CargandoDirective],
  selector: 'app-funciones',
  styleUrl: './funciones.scss',
  templateUrl: './funciones.html',
})
export class Funciones {

  private readonly funcionService = inject(FuncionService);
  private readonly modalService = inject(ModalService);
  private readonly snackBar = inject(SnackBarService);
  private readonly logService = inject(LogService);
  private readonly suscripcionPushService = inject(SuscripcionPushService);

  protected funcionesProximas = signal<FuncionModel[]|null>(null);
  protected pelicula = signal<PeliculaModel|null>(null);
  protected isLoading = signal(false);
  protected isEliminandoFuncion = signal<string|null>(null);

  async ngOnInit(){
    try{
      this.isLoading.set(true)
      this.funcionesProximas.set(await this.funcionService.getProximas());
    }
    finally{
      this.isLoading.set(false);
    }

  }

  protected async eliminarFuncion(funcion:FuncionModel){

    const fecha = funcion.fechaInicio.toLocaleDateString("es-AR");
    const hora = funcion.fechaInicio.toLocaleTimeString("es-AR", {hour: "2-digit", minute: "2-digit"});
    const confirmo = await this.modalService.confirmar(
      `¿Cancelar la función de "${funcion.peliculaTitulo}" del ${fecha} a las ${hora} (sala ${funcion.numeroSala})? Todas las compras pasan a crédito de cada cliente y no se puede deshacer.`
    );
    if(!confirmo) return;

    this.isEliminandoFuncion.set(funcion.id);
    try{
      const clientesAfectados = await this.funcionService.eliminarFuncion(funcion.id);
      await this.logService.crearMiLog(AccionLogEnum.CANCELAR_FUNCION, `Película: ${funcion.peliculaTitulo} · ${fecha} ${hora} · Sala ${funcion.numeroSala} · Clientes acreditados: ${clientesAfectados.length}`);
      this.funcionesProximas.update(funciones => funciones!.filter(f => f.id !== funcion.id));
      this.snackBar.exito(`Función cancelada. Se acreditó a ${clientesAfectados.length} cliente(s)`, 5);
      await this.avisarALosClientes(funcion.id, clientesAfectados);
    }
    catch(error){
      if(!(error instanceof FuncionYaCanceladaError) && !(error instanceof FuncionYaTerminoError)) throw error;
      this.snackBar.error(error.message, 5);
    }
    this.isEliminandoFuncion.set(null);
  }

  private async avisarALosClientes(idFuncion: string, idsClientes: string[]){
    if(idsClientes.length === 0) return;
    try{
      await this.suscripcionPushService.avisarFuncionCancelada(idFuncion, idsClientes);
    }
    catch{
      this.snackBar.error("La función se canceló, pero no se pudo enviar el aviso a los clientes", 5);
    }
  }

}
