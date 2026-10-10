import { AbstractControl, ValidationErrors } from "@angular/forms";

/* Valida que el numero sea entero */
export function numeroEntero(control: AbstractControl): ValidationErrors | null {
    const numero = control.value
    if (!numero) return null;
    return Number.isInteger(numero)? null: {numeroEntero: true};
}