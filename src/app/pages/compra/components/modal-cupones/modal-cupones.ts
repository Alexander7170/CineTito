import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CuponesDeClientesVisualizacion } from '../../../../models/cupones-de-clientes.model';
import { TipoCuponesEnum } from '../../../../enums/tipo-cupones.enum';
import { TipoCuponPipe } from '../../../../pipes';

@Component({
  imports: [MatDialogClose, MatIconModule, TipoCuponPipe],
  selector: 'app-modal-cupones',
  styleUrl: './modal-cupones.scss',
  templateUrl: './modal-cupones.html',
})
export class ModalCupones {
  // Al cerrar devuelve el tipo de cupon elegido, null si no quiere ninguno, o undefined si cancelo
  protected cupones = inject<CuponesDeClientesVisualizacion[]>(MAT_DIALOG_DATA);
  protected tieneCuponPrimeraCompra = this.cupones.some(cupon => cupon.tipo_cupon === TipoCuponesEnum.PRIMERA_COMPRA);
}
