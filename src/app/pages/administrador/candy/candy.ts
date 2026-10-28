import { Component, signal, inject } from '@angular/core';
import { ProductoCandyService } from '../../../services/producto-candy.service';
import { ProductoCandyModel, ProductoCandyUpdateActividad } from '../../../models/producto-candy.model';
import { RouterLink } from '@angular/router';
import { CategoriaProductoCandyPipe } from '../../../pipes/categoria-producto-candy-pipe';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../components/cargando/cargando';

@Component({
  imports: [RouterLink, CategoriaProductoCandyPipe, Cargando],
  selector: 'app-candy',
  styleUrl: './candy.scss',
  templateUrl: './candy.html',
})
export class Candy {

  private readonly candyS = inject(ProductoCandyService);
  
  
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
