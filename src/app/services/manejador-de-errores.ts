import { ErrorHandler, inject, Injector, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ModalError } from '../components/modal-error/modal-error';
import { NavegacionService } from './navegacion.service';
import { AuthService } from './supabase/auth.service';

@Service()
export class ManejadorDeErrores implements ErrorHandler{
    private injector = inject(Injector);

    handleError(error: unknown): void {
        console.error(new Date().toLocaleString(), error);
        const modal = this.injector.get(MatDialog);

        // Si ya hay un modal abierto, no se abre otro aunque lleguen mas errores.
        if(modal.openDialogs.length > 0){
            return;
        }

        modal.open(ModalError, {
            disableClose: true,
            data: {titulo: "Ocurrió un error inesperado", mensaje: "Te vamos a redirigir al inicio."}
        }).afterClosed().subscribe(() => {
            const authService = this.injector.get(AuthService);
            this.injector.get(NavegacionService).navegarAHome(authService.rolUser);
        });
    }

}
