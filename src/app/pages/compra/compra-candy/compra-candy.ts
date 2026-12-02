import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../features/producto-candy/producto-candy.service';
import { ProductoCandyModel } from '../../../features/producto-candy/producto-candy.model';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CategoriaProductoCandyPipe } from '../../../shared/pipes/categoria-producto-candy-pipe';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ImagenRespaldoDirective } from '../../../shared/directives/imagen-respaldo.directive';
import { StorageCarrito } from '../../../shared/services/storage/storage-carrito';
import { StorageCarritoDTO } from '../../../shared/services/storage/storage-carrito.dto';

@Component({
  imports: [Cargando, CategoriaProductoCandyPipe, MatIconModule, ImagenRespaldoDirective, RouterLink],
  selector: 'app-compra-candy',
  styleUrl: './compra-candy.scss',
  templateUrl: './compra-candy.html',
})
export class CompraCandy {

  private candyS = inject(ProductoCandyService);
  private storageCarrito = inject(StorageCarrito);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  protected isLoadingPage = signal(true);
  protected productos = signal<ProductoCandyModel[]>([]);
  protected carrito = signal<StorageCarritoDTO[]>([]);
  private canal:RealtimeChannel|null = null

  protected get total(): number {
    return this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto)!.precio * item.cantidad, 0);
  }

  protected getProducto(idProducto: string): ProductoCandyModel|undefined {
    return this.productos().find(p => p.id === idProducto);
  }

  protected getCantidad(idProducto: string): number {
    return this.carrito().find(item => item.idProducto === idProducto)?.cantidad ?? 0;
  }

  protected sumar(idProducto: string){
    if(this.getCantidad(idProducto) === 0){
      this.carrito.update(carrito => [...carrito, {idProducto, cantidad: 1}]);
    }
    else{
      this.carrito.update(carrito => carrito.map(item => item.idProducto === idProducto ? {...item, cantidad: item.cantidad + 1} : item));
    }
    this.storageCarrito.guardarCarrito(this.carrito());
  }

  protected restar(idProducto: string){
    this.carrito.update(carrito => carrito
      .map(item => item.idProducto === idProducto ? {...item, cantidad: item.cantidad - 1} : item)
      .filter(item => item.cantidad > 0));
    this.storageCarrito.guardarCarrito(this.carrito());
  }

  protected volver(){
    this.router.navigate(['../butacas'], {relativeTo: this.route});
  }

  private async actualizarProductos(){
    this.productos.set(await this.candyS.getAllDisponibles());
    this.carrito.set(this.storageCarrito.getCarrito().filter(item => this.getProducto(item.idProducto)));
    this.storageCarrito.guardarCarrito(this.carrito());
  }

  async ngOnInit(){
    await this.actualizarProductos();
    this.canal = this.candyS.suscribirseACambios(() => this.actualizarProductos());
    this.isLoadingPage.set(false);
  }

  ngOnDestroy(){

    if(this.canal){
      this.candyS.desuscribirseACambios(this.canal);
    }

  }

}
