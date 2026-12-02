import { Component, signal, inject } from '@angular/core';
import { ProductoCandyService } from '../../../features/producto-candy/producto-candy.service';
import { ProductoCandyModel } from '../../../features/producto-candy/producto-candy.model';
import { ProductoCandyUpdateActividad } from '../../../features/producto-candy/dto/producto-candy-update-actividad.dto';
import { RouterLink } from '@angular/router';
import { CategoriaProductoCandyPipe } from '../../../shared/pipes/categoria-producto-candy-pipe';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';

@Component({
  imports: [RouterLink, CategoriaProductoCandyPipe, Cargando, CargandoDirective],
  selector: 'app-candy',
  styleUrl: './candy.scss',
  templateUrl: './candy.html',
})
export class Candy {

  private readonly candyS = inject(ProductoCandyService);
  private readonly logService = inject(LogService);
  
  
  protected isLoadingPage = signal(false);
  protected isLoadingUpdateActividad = signal<string|null>(null);
  protected productosCandy = signal<ProductoCandyModel[]>([]);
  private canal: RealtimeChannel|null = null;
  
  
  public async setearProductos():Promise<void>{
    this.productosCandy.set(await this.candyS.getAll());
  }

  protected async clickCambiarActividad(productoCandyModel:ProductoCandyModel):Promise<void>{
    this.isLoadingUpdateActividad.set(productoCandyModel.id);

    const productoUpdate: ProductoCandyUpdateActividad = {activo:!productoCandyModel.activo};

    await this.candyS.updateActividad(productoUpdate,productoCandyModel.id);
    await this.logService.crearMiLog(AccionLogEnum.CAMBIAR_ACTIVIDAD_PRODUCTO, `Producto: ${productoCandyModel.nombre} · ${productoUpdate.activo ? "Activado" : "Desactivado"}`);
    this.isLoadingUpdateActividad.set(null);
    
  }

  async ngOnInit(){

    this.isLoadingPage.set(true);

    await this.setearProductos();
    this.canal = this.candyS.suscribirseACambios(()=>this.setearProductos());

    this.isLoadingPage.set(false);

  }

  ngOnDestroy(){
    if(this.canal){
      this.candyS.desuscribirseACambios(this.canal);
    }
  }


}
