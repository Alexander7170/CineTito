import { ErrorHandler, inject, Injector, Service } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Service()
export class ManejadorDeErrores implements ErrorHandler{
    private injector = inject(Injector);

    handleError(error: unknown): void {
        console.error(new Date().toLocaleString(), error);
        const snackBar = this.injector.get(MatSnackBar);
        snackBar.open('Ocurrió un error inesperado, intentá de nuevo', 'Cerrar');
    }

}
