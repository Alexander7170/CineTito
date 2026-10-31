import { AbstractControl, ValidationErrors } from "@angular/forms";
import { hoyTexto } from "../utils/fechas";

/* Valida que la fecha (string "AAAA-MM-DD" de un input type="date") no sea anterior a hoy */

export function fechaPasada(control: AbstractControl): ValidationErrors | null {
    const fecha = control.value;
    return fecha && fecha < hoyTexto() ? { fechaPasada: true } : null;
}
