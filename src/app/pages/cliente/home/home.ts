import { Component } from '@angular/core';
import { Navegacion } from '../components/navegacion/navegacion';

@Component({
  imports: [Navegacion],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
