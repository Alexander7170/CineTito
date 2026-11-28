import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../features/producto-candy/producto-candy.service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CategoriaProductoCandyPipe } from '../../../shared/pipes/categoria-producto-candy-pipe';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CompraEnCursoService } from '../../../features/compra/compra-en-curso.service';
import { ImagenRespaldoDirective } from '../../../shared/directives/imagen-respaldo.directive';

@Component({
  imports: [Cargando, CategoriaProductoCandyPipe, MatIconModule, ImagenRespaldoDirective],
  selector: 'app-compra-candy',
  styleUrl: './compra-candy.scss',
  templateUrl: './compra-candy.html',
})
export class CompraCandy {

  private candyS = inject(ProductoCandyService);
  protected compraEnCurso = inject(CompraEnCursoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  protected isLoadingPage = signal(true);
  private canal:RealtimeChannel|null = null

  protected volver(){
    this.router.navigate(['../butacas'], {relativeTo: this.route});
  }

  async ngOnInit(){
    await this.compraEnCurso.actualizarProductos();
    this.canal = this.candyS.suscribirseACambios(()=>this.compraEnCurso.actualizarProductos());
    this.isLoadingPage.set(false);
  }

  ngOnDestroy(){

    if(this.canal){
      this.candyS.desuscribirseACambios(this.canal);
    }

  }

}
