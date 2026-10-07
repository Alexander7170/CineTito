import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink} from '@angular/router';
@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-peliculas',
  styleUrl: './peliculas.scss',
  templateUrl: './peliculas.html',
})
export class Peliculas {
  
  private readonly router = inject(Router);

  protected irAListaPeliculas(): void{
    this.router.navigateByUrl("administrador/peliculas");
  }
  protected irACrearPelicula(): void{
    this.router.navigateByUrl("administrador/peliculas");
  }

}
