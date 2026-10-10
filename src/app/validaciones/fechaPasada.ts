import { AbstractControl, ValidationErrors } from "@angular/forms";

/* Valida que la fecha (string "AAAA-MM-DD" de un input type="date") no sea anterior a hoy */
export function fechaPasada(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;

    const hoy = new Date();
    const hoyTexto = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    return control.value < hoyTexto ? { fechaPasada: true } : null;
}
