import { Component, inject, signal } from '@angular/core';
import { CombosService } from '../../../features/combos/combos.service';
import { CombosModel } from '../../../features/combos/combos.model';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { RouterLink } from '@angular/router';

@Component({
  imports: [Cargando, RouterLink],
  selector: 'app-combos-lista',
  styleUrl: './combos-lista.scss',
  templateUrl: './combos-lista.html',
})
export class CombosLista {

  private readonly combosService = inject(CombosService);

  protected isLoadingPage = signal(false);
  protected combos = signal<CombosModel[]>([]);

  async ngOnInit(){

    this.isLoadingPage.set(true);
    this.combos.set(await this.combosService.getCombos());
    this.isLoadingPage.set(false);
  }

}
