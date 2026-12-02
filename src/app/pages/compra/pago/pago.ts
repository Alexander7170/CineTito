import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { TipoButacaPipe, TipoCuponPipe } from '../../../shared/pipes';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { StorageCarrito } from '../../../shared/services/storage/storage-carrito';
import { StorageCarritoDTO } from '../../../shared/services/storage/storage-carrito.dto';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { FuncionButacaService } from '../../../features/funcion-butaca/funcion-butaca.service';
import { FuncionButacaModel } from '../../../features/funcion-butaca/funcion-butaca.model';
import { TipoButacaService } from '../../../features/butacas/butaca-tipo/tipo-butaca.service';
import { TipoButacaEnum } from '../../../features/butacas/butaca-tipo/tipo-butaca.enum';
import { ProductoCandyService } from '../../../features/producto-candy/producto-candy.service';
import { ProductoCandyModel } from '../../../features/producto-candy/producto-candy.model';
import { UsuarioService } from '../../../features/gestion-usuarios/usuario/usuario.service';
import { RolUsuarioEnum } from '../../../features/gestion-usuarios/usuario/rol-usuario.enum';
import { ClienteService } from '../../../features/gestion-usuarios/cliente/cliente.service';
import { CuponesDeClientesServices } from '../../../features/gestion-cupones/cupones-de-clientes/cupones-de-clientes.services';
import { CuponesDeClientesVisualizacion } from '../../../features/gestion-cupones/cupones-de-clientes/dto/cupones-de-clientes-visualizacion.dto';
import { TipoCuponesEnum } from '../../../features/gestion-cupones/cupon/tipo-cupones.enum';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { ConfirmarCompraDTO } from '../../../features/flujo-compra/compra/dto/compra-creacion.dto';
import { CombosService } from '../../../features/combos/combos.service';
import { CombosModel } from '../../../features/combos/combos.model';

@Component({
  imports: [Cargando, CargandoDirective, MatIconModule, RouterLink, TipoButacaPipe, TipoCuponPipe],
  selector: 'app-pago',
  styleUrl: './pago.scss',
  templateUrl: './pago.html',
})
export class Pago {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(SnackBarService);
  private storageCarrito = inject(StorageCarrito);
  private funcionService = inject(FuncionService);
  private funcionButacaService = inject(FuncionButacaService);
  private tipoButacaService = inject(TipoButacaService);
  private productoCandyService = inject(ProductoCandyService);
  private usuarioService = inject(UsuarioService);
  private clienteService = inject(ClienteService);
  private cuponesDeClientesService = inject(CuponesDeClientesServices);
  private compraService = inject(CompraService);
  private combosService = inject(CombosService);

  protected isLoadingPage = signal(true);
  protected isLoadingPago = signal(false);
  protected readonly tipoButacaEnum = TipoButacaEnum;

  protected precioBase = signal(0);
  protected puntosButaca = signal(0);
  protected recargoVip = signal(0);
  protected butacas = signal<FuncionButacaModel[]>([]);
  protected productos = signal<ProductoCandyModel[]>([]);
  protected carrito = signal<StorageCarritoDTO[]>([]);
  protected combos = signal<CombosModel[]>([])

  protected idCliente = signal<string|null>(null);
  protected puntosCliente = signal(0);
  protected creditoCliente = signal(0);
  protected cupones = signal<CuponesDeClientesVisualizacion[]>([]);

  protected butacasCanjeadas = signal<string[]>([]);
  protected canjesCandy = signal<StorageCarritoDTO[]>([]);
  protected cuponElegido = signal<TipoCuponesEnum|null>(null);
  protected combosElegidos = signal<{idCombo: string, cantidad: number}[]>([]);

  private get idFuncion(): string {
    return this.route.parent!.snapshot.paramMap.get('id')!;
  }

  protected getProducto(idProducto: string): ProductoCandyModel {
    return this.productos().find(p => p.id === idProducto)!;
  }

  private getCombo(idCombo: string): CombosModel {
    return this.combos().find(c => c.id === idCombo)!;
  }

  protected getPrecioButaca(butaca: FuncionButacaModel): number {
    return this.precioBase() + (butaca.tipo === TipoButacaEnum.VIP ? this.recargoVip() : 0);
  }

  protected isCanjeada(butaca: FuncionButacaModel): boolean {
    return this.butacasCanjeadas().includes(butaca.idButaca);
  }

  protected getCantidadCanje(idProducto: string): number {
    return this.canjesCandy().find(c => c.idProducto === idProducto)?.cantidad ?? 0;
  }

  protected getCantidadCombo(idCombo: string): number {
    return this.combosElegidos().find(c => c.idCombo === idCombo)?.cantidad ?? 0;
  }

  private get entradasEnCombos(): number {
    return this.combosElegidos().reduce((total, c) => total + this.getCombo(c.idCombo).cantidadEntradas * c.cantidad, 0);
  }

  protected getCantidadEnCombos(idProducto: string): number {
    return this.combosElegidos().reduce((total, c) => {
      const productoCombo = this.getCombo(c.idCombo).combosProductos.find(cp => cp.producto.id === idProducto);
      return total + (productoCombo ? productoCombo.cantidad * c.cantidad : 0);
    }, 0);
  }

  private get butacasLibres(): number {
    return this.butacas().length - this.butacasCanjeadas().length - this.entradasEnCombos;
  }

  private getCandyLibre(item: StorageCarritoDTO): number {
    return item.cantidad - this.getCantidadCanje(item.idProducto) - this.getCantidadEnCombos(item.idProducto);
  }

  protected isEnCombo(butaca: FuncionButacaModel): boolean {
    if(this.isCanjeada(butaca)) return false;
    return this.butacas().filter(b => !this.isCanjeada(b)).indexOf(butaca) < this.entradasEnCombos;
  }

  protected getPrecioAPagarButaca(butaca: FuncionButacaModel): number {
    if(this.isCanjeada(butaca)) return 0;
    if(this.isEnCombo(butaca)) return butaca.tipo === TipoButacaEnum.VIP ? this.recargoVip() : 0;
    return this.getPrecioButaca(butaca);
  }

  protected get totalEntradas(): number {
    return this.butacas().reduce((total, b) => total + this.getPrecioAPagarButaca(b), 0);
  }

  protected get totalCandy(): number {
    return this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto).precio * this.getCandyLibre(item), 0);
  }

  protected get totalCombos(): number {
    return this.combosElegidos().reduce((total, c) => total + this.getCombo(c.idCombo).precio * c.cantidad, 0);
  }

  protected get totalEfectivo(): number {
    return this.totalEntradas + this.totalCandy + this.totalCombos;
  }

  protected get puntosUsados(): number {
    const puntosCandy = this.canjesCandy().reduce((total, c) => total + this.getProducto(c.idProducto).puntos * c.cantidad, 0);
    return this.butacasCanjeadas().length * this.puntosButaca() + puntosCandy;
  }

  protected get puntosRestantes(): number {
    return this.puntosCliente() - this.puntosUsados;
  }

  protected get descuento(): number {
    const cupon = this.cupones().find(c => c.tipo_cupon === this.cuponElegido());
    return cupon ? Math.round(this.totalEfectivo * cupon.cupon.descuento / 100) : 0;
  }

  protected get creditoUsado(): number {
    return Math.min(this.creditoCliente(), this.totalEfectivo - this.descuento);
  }

  protected get totalAPagar(): number {
    return this.totalEfectivo - this.descuento - this.creditoUsado;
  }

  private alcanzanPuntos(puntos: number): boolean {
    if(this.puntosRestantes < puntos){
      this.snackBar.error("No tenés puntos suficientes para canjearlo");
      return false;
    }
    return true;
  }

  protected clickCanjearButaca(butaca: FuncionButacaModel){
    if(this.isCanjeada(butaca)){
      this.butacasCanjeadas.update(ids => ids.filter(id => id !== butaca.idButaca));
    }
    else if(this.butacasLibres <= 0){
      this.snackBar.error("Esa entrada está dentro de un combo. Quitá el combo para canjearla");
    }
    else if(this.alcanzanPuntos(this.puntosButaca())){
      this.butacasCanjeadas.update(ids => [...ids, butaca.idButaca]);
    }
  }

  protected sumarCanjeProducto(item: StorageCarritoDTO){
    const canje = this.getCantidadCanje(item.idProducto);
    if(this.getCandyLibre(item) <= 0 || !this.alcanzanPuntos(this.getProducto(item.idProducto).puntos)){
      return;
    }
    if(canje === 0){
      this.canjesCandy.update(canjes => [...canjes, {idProducto: item.idProducto, cantidad: 1}]);
    }
    else{
      this.canjesCandy.update(canjes => canjes.map(c => c.idProducto === item.idProducto ? {...c, cantidad: c.cantidad + 1} : c));
    }
  }

  protected restarCanjeProducto(item: StorageCarritoDTO){
    this.canjesCandy.update(canjes => canjes
      .map(c => c.idProducto === item.idProducto ? {...c, cantidad: c.cantidad - 1} : c)
      .filter(c => c.cantidad > 0));
  }

  protected puedeSumarCombo(combo: CombosModel): boolean {
    if(this.butacasLibres < combo.cantidadEntradas) return false;
    return combo.combosProductos.every(cp => {
      const item = this.carrito().find(i => i.idProducto === cp.producto.id);
      return item !== undefined && this.getCandyLibre(item) >= cp.cantidad;
    });
  }

  protected sumarCombo(combo: CombosModel){
    if(!this.puedeSumarCombo(combo)){
      this.snackBar.error("Te faltan entradas o productos del candy para armar este combo");
      return;
    }
    if(this.getCantidadCombo(combo.id) === 0){
      this.combosElegidos.update(combos => [...combos, {idCombo: combo.id, cantidad: 1}]);
    }
    else{
      this.combosElegidos.update(combos => combos.map(c => c.idCombo === combo.id ? {...c, cantidad: c.cantidad + 1} : c));
    }
  }

  protected restarCombo(combo: CombosModel){
    this.combosElegidos.update(combos => combos
      .map(c => c.idCombo === combo.id ? {...c, cantidad: c.cantidad - 1} : c)
      .filter(c => c.cantidad > 0));
  }

  private armarCompra(): ConfirmarCompraDTO {
    return {
      idFuncion: this.idFuncion,
      id_cliente: this.idCliente(),
      butacasCompradas: this.butacas().map(b => ({
        idButaca: b.idButaca,
        montoAbonado: this.getPrecioAPagarButaca(b),
        puntosAbonados: this.isCanjeada(b) ? this.puntosButaca() : 0
      })),
      productosCandy: this.carrito()
        .filter(item => item.cantidad - this.getCantidadCanje(item.idProducto) > 0)
        .map(item => ({
          id_producto_candy: item.idProducto,
          cantidad: item.cantidad - this.getCantidadCanje(item.idProducto),
          precio_unitario: this.getProducto(item.idProducto).precio,
          importe: this.getProducto(item.idProducto).precio * this.getCandyLibre(item)
        })),
      productosCandyCanjeados: this.canjesCandy().map(c => ({
        id_producto: c.idProducto,
        cantidad: c.cantidad,
        valor_punto_unitario: this.getProducto(c.idProducto).puntos
      })),
      cuponUsado: this.cuponElegido(),
      descuentoAplicado: this.descuento,
      creditoUsado: this.creditoUsado,
      combosUsados: this.combosElegidos().map(c => ({
        id_combo: c.idCombo,
        precio_unitario: this.getCombo(c.idCombo).precio,
        cantidad: c.cantidad
      }))
    };
  }

  protected async confirmarCompra(){
    this.isLoadingPago.set(true);
    const compra = this.armarCompra();
    const idCompra = await this.compraService.confirmarCompra(compra);
    if(compra.creditoUsado > 0){
      this.snackBar.exito(`Se usaron $${compra.creditoUsado} de tu crédito disponible`, 5);
    }
    this.router.navigateByUrl(`/cliente/compra/${idCompra}`);
  }

  async ngOnInit(){

    const funcion = await this.funcionService.getPorID(this.idFuncion);
    this.precioBase.set(funcion.precioBase);
    this.puntosButaca.set(funcion.puntosCanje);
    this.recargoVip.set(await this.tipoButacaService.getRecargoVIP());
    this.butacas.set(await this.funcionButacaService.getButacasPorMiEstadia());

    this.productos.set(await this.productoCandyService.getAllDisponibles());
    this.carrito.set(this.storageCarrito.getCarrito().filter(item => this.productos().some(p => p.id === item.idProducto)));
    this.combos.set((await this.combosService.getCombos()).filter(combo => combo.formato === funcion.formato));

    const usuario = await this.usuarioService.getUserLogueado();
    if(usuario?.rol === RolUsuarioEnum.CLIENTE){
      const cliente = await this.clienteService.getClientePorID(usuario.id);
      this.idCliente.set(cliente.id);
      this.puntosCliente.set(cliente.puntos);
      this.creditoCliente.set(cliente.credito);
      this.cupones.set((await this.cuponesDeClientesService.getCuponesPorCliente(cliente.id)).filter(c => c.cantidad > 0));
    }

    this.isLoadingPage.set(false);
  }

}
