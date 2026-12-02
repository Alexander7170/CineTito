import { Component, inject, input, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FuncionButacaModel } from '../../../../features/funcion-butaca/funcion-butaca.model';
import { FuncionButacaTabla } from '../../../../features/funcion-butaca/funcion-butaca.tabla';
import { FuncionButacaService } from '../../../../features/funcion-butaca/funcion-butaca.service';
import { TipoButacaEnum } from '../../../../features/butacas/butaca-tipo/tipo-butaca.enum';
import { ReservaButacaStorage } from '../../../../shared/services/storage/storage-estadia';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';

@Component({
  imports: [MatIconModule, CargandoDirective],
  selector: 'app-component-butaca',
  styleUrl: './component-butaca.scss',
  templateUrl: './component-butaca.html',
  host: {
    '[class.discapacitados]': 'butaca().tipo === tipoButacaEnum.DISCAPACITADOS',
  },
})
export class ComponentButaca {

  private funcionButacaService = inject(FuncionButacaService);
  private reservaButacaStorage = inject(ReservaButacaStorage);

  public butaca = input.required<FuncionButacaModel>();
  public cambio = output<FuncionButacaModel>();

  protected procesando = signal(false);
  protected readonly tipoButacaEnum = TipoButacaEnum;

  protected async clickButaca(){
    if(this.procesando()){
      return;
    }
    this.procesando.set(true);

    const butaca = this.butaca();
    const funcionButaca: FuncionButacaTabla = {
      id_butaca: butaca.idButaca,
      id_funcion: butaca.idFuncion,
      id_estadia_compra: butaca.esMia ? null : this.reservaButacaStorage.getNumeroReserva()
    };

    const butacaActualizada = butaca.esMia
      ? await this.funcionButacaService.eliminarReserva(funcionButaca)
      : await this.funcionButacaService.marcarButacaComoReservada(funcionButaca);

    this.cambio.emit(butacaActualizada);
    this.procesando.set(false);
  }

}
