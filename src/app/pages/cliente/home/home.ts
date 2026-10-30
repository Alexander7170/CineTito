import { Component } from '@angular/core';
import { PeliculasMasVistas } from './components/peliculas-mas-vistas/peliculas-mas-vistas';

@Component({
  imports: [PeliculasMasVistas],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
