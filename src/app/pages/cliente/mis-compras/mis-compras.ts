import { Component, inject, LOCALE_ID, signal } from '@angular/core';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { CompraVisualizacion } from '../../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { AuthService } from '../../../core/supabase/auth.service';
import { EstadoCompraEnum } from '../../../features/flujo-compra/compra/estado-compra.enum';
import { DatePipe, formatDate } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { getTotalCompra } from '../../../shared/helpers/calcular-total-compra';
import { CancelacionHorarioInvalidoError } from '../../../core/errores-propios/cancelacion-horario-invalido.error';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { ModalService } from '../../../shared/services/modal.service';
import { getPuntosCompra } from '../../../shared/helpers/calcular-puntos-compra';

@Component({
  imports: [Cargando, CargandoDirective, DatePipe, RouterLink, HorarioPipe, IdiomaPipe],
  selector: 'app-mis-compras',
  styleUrl: './mis-compras.scss',
  templateUrl: './mis-compras.html',
})
export class MisCompras {

  private readonly compraService = inject(CompraService);
  private readonly authService = inject(AuthService);
  private readonly snackService = inject(SnackBarService);
  private readonly modalService = inject(ModalService);
  private readonly locale = inject(LOCALE_ID);

  protected isLoadingPage = signal(true);
  protected isLoadingCancelacion = signal<string|null>(null);
  protected isErrorCancelacion = signal(false);
  protected misComprasAbonadas = signal<CompraVisualizacion[]>([]);
  protected comprasCanceladasPorElCine = signal<CompraVisualizacion[]>([]);
  protected readonly calcularTotalCompra = getTotalCompra;
  protected readonly calcularPuntosCompra = getPuntosCompra;

  private async setMisCompras(){

    const idLogueado = await this.authService.getIdUserLogueado();
    if(!idLogueado){
      throw new Error("No se puede ver las compras si no estas logueado")
    }

    this.misComprasAbonadas.set(await this.compraService.getMisComprasPendientes(idLogueado))
    this.comprasCanceladasPorElCine.set(await this.compraService.getMisComprasCanceladasPorElCine(idLogueado))
  }

  // El modal ya le muestra cuanto se le devuelve, por eso el snack de exito no lo repite
  protected async clickCancelarCompra(compra: CompraVisualizacion){
    const funcion = compra.entradas[0].funcion_butaca.funcion;
    const fecha = formatDate(funcion.fecha_inicio, "dd/MM/yyyy 'a las' HH:mm", this.locale);
    const mensaje = `¿Seguro que querés cancelar la compra de ${funcion.pelicula.nombre} del ${fecha}? `
      + `Se te devolverán ${getPuntosCompra(compra)} puntos y se te asignarán $${getTotalCompra(compra)} de crédito.`;

    if(await this.modalService.confirmar(mensaje)){
      await this.cancelarCompra(compra);
    }
  }

  private async cancelarCompra(compra: CompraVisualizacion){
    try{
      this.isLoadingCancelacion.set(compra.id);
      await this.compraService.cancelarCompra(compra.id);
      this.misComprasAbonadas.update(compras => compras.filter(c => c.id !== compra.id));
      this.snackService.exito("Tu compra fue cancelada. La devolución ya está en tu cuenta");
    }
    catch(error){
      if(error instanceof CancelacionHorarioInvalidoError){
        this.snackService.error("No se puede cancelar, minimo con 2 horas de anticipacion respecto al inicio de funcion", 5);
      }
      else{
        throw error
      }
    }
    finally{
      this.isLoadingCancelacion.set(null);
    }

  }

  async ngOnInit(){

    await this.setMisCompras();
    this.isLoadingPage.set(false)
  }
  
}
