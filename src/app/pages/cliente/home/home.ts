import { Component } from '@angular/core';
import { PeliculasMasVistas } from './components/peliculas-mas-vistas/peliculas-mas-vistas';
import { Combos } from './components/combos/combos';

@Component({
  imports: [PeliculasMasVistas, Combos],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
