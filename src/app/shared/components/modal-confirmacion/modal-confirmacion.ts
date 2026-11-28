import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';

@Component({
  imports: [MatDialogClose],
  selector: 'app-modal-confirmacion',
  styleUrl: './modal-confirmacion.scss',
  templateUrl: './modal-confirmacion.html',
})
export class ModalConfirmacion {
  // Quien abre el modal le pasa el mensaje en data. Al cerrar devuelve true (confirmar) o false (cancelar)
  protected mensaje = inject<string>(MAT_DIALOG_DATA);
}
