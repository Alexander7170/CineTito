import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';

@Component({
  imports: [MatDialogClose],
  selector: 'app-modal-error',
  styleUrl: './modal-error.scss',
  templateUrl: './modal-error.html',
})
export class ModalError {
  // Quien abre el modal le pasa el mensaje en data
  protected mensaje = inject<string>(MAT_DIALOG_DATA);
}
