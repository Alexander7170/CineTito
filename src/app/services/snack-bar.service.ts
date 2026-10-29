import { inject, Service } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

// Todos los snackbar de la app: arriba a la derecha y 3 segundos.
// El snackbar no se cierra al cambiar de ruta, por eso se puede abrir antes de navegar
@Service()
export class SnackBarService {

    private readonly snackBar = inject(MatSnackBar);

    public exito(mensaje: string): void {
        this.abrir(mensaje, "tito-snackbar-exito");
    }

    public error(mensaje: string): void {
        this.abrir(mensaje, "tito-snackbar-error");
    }

    private abrir(mensaje: string, panelClass: string): void {
        this.snackBar.open(mensaje, "", {
            duration: 3000,
            verticalPosition: "bottom",
            horizontalPosition: "center",
            panelClass
        });
    }
}
