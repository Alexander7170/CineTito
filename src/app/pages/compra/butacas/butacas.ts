import { Component, inject, signal } from '@angular/core';
import { FuncionButacaModel } from '../../../features/funcion-butaca/funcion-butaca.model';
import { FuncionButacaService } from '../../../features/funcion-butaca/funcion-butaca.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { RealtimeChannel } from '@supabase/supabase-js';
import { MatIconModule } from '@angular/material/icon';
import { TipoButacaEnum } from '../../../features/butacas/butaca-tipo/tipo-butaca.enum';
import { TipoButacaPipe } from '../../../shared/pipes';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { TipoButacaService } from '../../../features/butacas/butaca-tipo/tipo-butaca.service';
import { ComponentButaca } from './component-butaca/component-butaca';
@Component({
  imports: [Cargando, MatIconModule, TipoButacaPipe, RouterLink, ComponentButaca],
  selector: 'app-butacas',
  styleUrl: './butacas.scss',
  templateUrl: './butacas.html',
})
export class Butacas {

  private route = inject(ActivatedRoute);
  private funcionButacaService = inject(FuncionButacaService);
  private funcionService = inject(FuncionService);
  private tipoButacaService = inject(TipoButacaService);

  protected isLoadingPage = signal(false)
  protected butacas = signal<FuncionButacaModel[]>([]);
  protected precioBase = signal(0);
  protected recargoVip = signal(0);

  protected readonly tipoButacaEnum = TipoButacaEnum;
  private canal:RealtimeChannel|null = null;

  protected get primeraFila(): FuncionButacaModel[] {
    return this.butacas().filter((b) => b.letraFila === this.butacas()[0].letraFila);
  }

  protected get butacasElegidas(): FuncionButacaModel[] {
    return this.butacas().filter((b) => b.esMia);
  }

  protected get subtotal(): number {
    return this.butacasElegidas.reduce((total, b) => total + this.precioBase() + (b.tipo === TipoButacaEnum.VIP ? this.recargoVip() : 0), 0);
  }

  private get idFuncion(): string {
    return this.route.parent!.snapshot.paramMap.get('id')!;
  }

  protected reemplazarButaca(butacaActualizada: FuncionButacaModel){
    this.butacas.update(butacas => butacas.map(b => b.idButaca === butacaActualizada.idButaca ? butacaActualizada : b));
  }

  private async actualizarButaca(idButaca: string){
    this.reemplazarButaca(await this.funcionButacaService.getButaca(this.idFuncion, idButaca));
  }

  async ngOnInit(){

    this.isLoadingPage.set(true)
    const funcion = await this.funcionService.getPorID(this.idFuncion);
    this.precioBase.set(funcion.precioBase);
    this.recargoVip.set(await this.tipoButacaService.getRecargoVIP());
    this.butacas.set(await this.funcionButacaService.getButacasPorFuncion(this.idFuncion));
    this.isLoadingPage.set(false);
    this.canal = this.funcionButacaService.suscribirseAButacasDeFuncion(this.idFuncion, (idButaca) => this.actualizarButaca(idButaca));
  }

  ngOnDestroy(){
    if(this.canal){
      this.funcionButacaService.desuscribirse(this.canal);
    }
  }

}
