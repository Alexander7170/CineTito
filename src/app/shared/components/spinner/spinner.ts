import { Component, input } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  imports: [MatProgressSpinner],
  selector: 'app-spinner',
  styleUrl: './spinner.scss',
  templateUrl: './spinner.html',
  // El mensaje crece junto con el diametro
  host: { '[style.font-size.px]': '10 + diametro() * 0.15' },
})
export class Spinner {
  public mensaje = input('');
  public diametro = input(20);
}
