import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ModalConfirmacion } from '../components/modal-confirmacion/modal-confirmacion';

@Service()
export class ModalService {

    private readonly modal = inject(MatDialog);

    // true solo si apreto Aceptar. Cancelar, Escape o click afuera devuelven false
    public async confirmar(mensaje: string): Promise<boolean> {
        const confirmo = await firstValueFrom(this.modal.open(ModalConfirmacion, {data: mensaje}).afterClosed());
        return confirmo === true;
    }
}
