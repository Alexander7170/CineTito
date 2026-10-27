import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../services/producto-candy.service';
import { ProductoCandyModel } from '../../../models/producto-candy.model';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Cargando } from '../../../components/cargando/cargando';
import { CategoriaProductoCandyPipe } from '../../../pipes/categoria-producto-candy-pipe';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { getCarrito, guardarCarrito } from '../../../utils/storage-carrito';
import { getIdEstadia } from '../../../utils/storage-estadia';
import { ProductoCarritoModel } from '../../../models/producto-carrito.model';
import { CompraService } from '../../../services/compra.service';
import { EstadiaVencidaError } from '../../../erroresPropios/EstadiaVencida';
import { ModalError } from '../../../components/modal-error/modal-error';

@Component({
  imports: [Cargando, CategoriaProductoCandyPipe, MatIconModule],
  selector: 'app-compra-candy',
  styleUrl: './compra-candy.scss',
  templateUrl: './compra-candy.html',
})
export class CompraCandy {

  private candyS = inject(ProductoCandyService);
  private compraService = inject(CompraService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private modal = inject(MatDialog);
  protected isLoadingPage = signal(true);
  protected isLoadingPago = signal(false);
  protected productosDisponibles = signal<ProductoCandyModel[]>([]);
  private canal:RealtimeChannel|null = null
  protected carrito = signal<ProductoCarritoModel[]>([]);
  // Suma de las entradas reservadas en la estadia
  protected totalEntradas = signal(0);

  // Compra solo muestra este componente cuando el id ya esta guardado
  private get idEstadia(): string {
    return getIdEstadia()!;
  }

  protected get totalCandy(): number {
    return this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto)!.precio * item.cantidad, 0);
  }

  protected get total(): number {
    return this.totalEntradas() + this.totalCandy;
  }

  private async setearProductos(){

    this.productosDisponibles.set(await this.candyS.getAllDisponibles());

    // Si un producto del carrito se desactivo, se saca del carrito
    this.carrito.update(carrito => carrito.filter(p => this.productosDisponibles().some(d => d.id === p.idProducto)));
    guardarCarrito(this.carrito());
  }

  protected getProducto(id:string){
    return this.productosDisponibles().find(p=>p.id === id);
  }

  protected clickAgregarAlCarrito(productoCandy: ProductoCandyModel){

    const producto = this.carrito().find(p=>p.idProducto === productoCandy.id);

    if(producto){
      producto.cantidad +=1
      this.carrito.update(carrito => [...carrito]);
    }
    else{
      this.carrito.update(carrito => [...carrito, {idProducto: productoCandy.id, cantidad:1}]);
    }

    guardarCarrito(this.carrito());
  }

  protected clickRestarDeCarrito(productoCandy:ProductoCandyModel){

    const producto = this.carrito().find(p=>p.idProducto === productoCandy.id);
    if(!producto){
      throw new Error("El producto a restar del carrito actualmente no existe en carrito");
    }
    if(producto.cantidad > 1){
      producto.cantidad -= 1;
      this.carrito.update(carrito=> [...carrito]);
    }
    else{
      this.carrito.update(carrito=>carrito.filter(p=> p.idProducto !== producto.idProducto));
    }
    guardarCarrito(this.carrito());

  }

  protected volver(){
    this.router.navigate(['../butacas'], {relativeTo: this.route});
  }

  protected async pagar(){
    this.isLoadingPago.set(true);
    try{
      const idCompra = await this.compraService.confirmarCompra(this.idEstadia, this.carrito());
      this.router.navigateByUrl(`/cliente/compra/${idCompra}`);
    }
    catch(error){
      if(error instanceof EstadiaVencidaError){
        this.modal.open(ModalError, {
          disableClose: true,
          data: {titulo: "Tu estadía venció", mensaje: "Se terminó el tiempo para completar tu compra y se liberaron tus butacas."}
        }).afterClosed().subscribe(() => this.router.navigateByUrl('/cliente/home'));
        return;
      }
      throw error;
    }
  }

  async ngOnInit(){

    // Si recargo la pagina, recupera lo que ya tenia en el carrito
    this.carrito.set(getCarrito());
    await this.setearProductos();
    const entradas = await this.compraService.armarEntradas(this.idEstadia);
    this.totalEntradas.set(entradas.reduce((total, e) => total + e.monto_abonado, 0));
    this.canal = this.candyS.suscribirseACambios(()=>this.setearProductos());
    this.isLoadingPage.set(false);
  }

  ngOnDestroy(){

    if(this.canal){
      this.candyS.desuscribirseACambios(this.canal);
    }

  }


}
