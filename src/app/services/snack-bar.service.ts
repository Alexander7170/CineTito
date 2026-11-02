import { inject, Service } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

// Todos los snackbar de la app: abajo al centro y 3 segundos, salvo que se pasen otros segundos.
// El snackbar no se cierra al cambiar de ruta, por eso se puede abrir antes de navegar
@Service()
export class SnackBarService {

    private readonly snackBar = inject(MatSnackBar);

    public exito(mensaje: string, segundos = 3): void {
        this.abrir(mensaje, "tito-snackbar-exito", segundos);
    }

    public error(mensaje: string, segundos = 3): void {
        this.abrir(mensaje, "tito-snackbar-error", segundos);
    }

    private abrir(mensaje: string, panelClass: string, segundos: number): void {
        this.snackBar.open(mensaje, "", {
            duration: segundos * 1000,
            verticalPosition: "bottom",
            horizontalPosition: "center",
            panelClass
        });
    }
}
