import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { BtnCerrarSesion, BtnNavHome } from '../../components/buttons';
@Component({
  imports: [RouterOutlet, BtnNavHome, BtnCerrarSesion],
  selector: 'app-administrador',
  styleUrl: './administrador.scss',
  templateUrl: './administrador.html',
})
export class Administrador {
  private readonly router = inject(Router);
  protected irAPeliculas():void{
    this.router.navigateByUrl("administrador/peliculas")
  }
  protected irAFunciones():void{
    this.router.navigateByUrl("/peliculas")
  }
  protected irAEmpleados():void{
    this.router.navigateByUrl("/peliculas")
  }
  protected irACandyBar():void{
    this.router.navigateByUrl("/peliculas")
  }

}
