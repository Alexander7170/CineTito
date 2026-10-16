import { AbstractControl, ValidationErrors } from "@angular/forms";
import { EstadoPeliculaEnum } from "../enums/estado-pelicula.enum";

/* Valida que la fecha (string "AAAA-MM-DD" de un input type="date") no sea anterior a hoy */

export function fechaProximamentePasada(grupoControles: AbstractControl): ValidationErrors | null {
    const estado = grupoControles.get('estado')?.value;
    const fecha = grupoControles.get('fechaEstreno')?.value;
    const hoy = new Date();
    const hoyTexto = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    return fecha < hoyTexto  && estado === EstadoPeliculaEnum.PROXIMAMENTE ? { fechaPasada: true } : null;
}
