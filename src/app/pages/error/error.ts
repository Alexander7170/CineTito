import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Sin guard ni services: si el error vino de Supabase o de un guard, esta pagina no puede volver a fallar
@Component({
  imports: [RouterLink],
  selector: 'app-pagina-error',
  styleUrl: './error.scss',
  templateUrl: './error.html',
})
export class PaginaError {}
