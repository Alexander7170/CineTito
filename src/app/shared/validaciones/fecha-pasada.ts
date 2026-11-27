import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";
import { hoyTexto } from "../helpers/fechas";

/* Valida que la fecha (string "AAAA-MM-DD" de un input type="date") no sea anterior a fechaMinima (por defecto, hoy).
   El mismo dia si se permite */

export function fechaPasada(fechaMinima?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const fecha = control.value;
        return fecha && fecha < (fechaMinima ?? hoyTexto()) ? { fechaPasada: true } : null;
    };
}
