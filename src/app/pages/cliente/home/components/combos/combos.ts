import { Component, inject, signal } from '@angular/core';
import { CombosService } from '../../../../../features/combos/combos.service';
import { CombosModel } from '../../../../../features/combos/combos.model';
import { Cargando } from '../../../../../shared/components/cargando/cargando';

@Component({
  imports: [Cargando],
  selector: 'app-combos',
  styleUrl: './combos.scss',
  templateUrl: './combos.html',
})
export class Combos {

  private readonly combosService = inject(CombosService);

  protected isLoading = signal(true);
  protected combos = signal<CombosModel[]>([]);

  async ngOnInit(){

    this.combos.set(await this.combosService.getCombos());
    this.isLoading.set(false);
  }

}
