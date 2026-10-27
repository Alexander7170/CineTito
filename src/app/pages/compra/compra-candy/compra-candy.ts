import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../services/producto-candy.service';
import { ProductoCandyModel } from '../../../models/producto-candy.model';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../components/cargando/cargando';
import { CategoriaProductoCandyPipe } from '../../../pipes/categoria-producto-candy-pipe';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { getCarrito, guardarCarrito } from '../../../utils/sessionStorageCarrito';

@Component({
  imports: [Cargando, CategoriaProductoCandyPipe, MatIconModule],
  selector: 'app-compra-candy',
  styleUrl: './compra-candy.scss',
  templateUrl: './compra-candy.html',
})
export class CompraCandy {

  private candyS = inject(ProductoCandyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  protected isLoadingPage = signal(true);
  protected productosDisponibles = signal<ProductoCandyModel[]>([]);
  private canal:RealtimeChannel|null = null
  // id del producto -> cantidad. Se guarda en sessionStorage para no perderlo al recargar
  protected carrito = signal<Record<string, number>>(getCarrito());

  // Solo los que siguen disponibles: si el admin oculta uno, deja de aparecer en el carrito
  protected get productosEnCarrito(): ProductoCandyModel[] {
    return this.productosDisponibles().filter((p) => this.carrito()[p.id]);
  }

  protected get total(): number {
    return this.productosEnCarrito.reduce((total, p) => total + p.precio * this.carrito()[p.id], 0);
  }

  private async setearProductos(){

    this.productosDisponibles.set(await this.candyS.getAllDisponibles());

  }

  protected clickAgregarAlCarrito(producto: ProductoCandyModel){

    this.carrito.update(carrito => ({...carrito, [producto.id]: (carrito[producto.id] ?? 0) + 1}));
    guardarCarrito(this.carrito());
  }

  protected clickRestarDeCarrito(producto:ProductoCandyModel){

    // Si queda en 0 se saca del carrito
    this.carrito.update(carrito => {
      const {[producto.id]: cantidad, ...resto} = carrito;
      return cantidad > 1 ? {...resto, [producto.id]: cantidad - 1} : resto;
    });
    guardarCarrito(this.carrito());

  }

  protected volver(){
    this.router.navigate(['../butacas'], {relativeTo: this.route});
  }

  protected continuar(){
    this.router.navigate(['../pago'], {relativeTo: this.route});
  }

  async ngOnInit(){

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
