import { inject, Service, signal } from '@angular/core';
import { SnackBarService } from './snack-bar.service';
import { FuncionVisualizacion } from '../models/funcion.model';
import { FormatoModel } from '../models/formato.model';
import { ButacaModel } from '../models/butaca.model';
import { ProductoCandyModel } from '../models/producto-candy.model';
import { ProductoCarritoModel } from '../models/producto-carrito.model';
import { RolUsuarioEnum } from '../enums/rol-usuario.enum';
import { FuncionService } from './funcion.service';
import { FormatoService } from './formato.service';
import { ProductoCandyService } from './producto-candy.service';
import { CompraService } from './compra.service';
import { AuthService } from './supabase/auth.service';
import { ClienteService } from './cliente.service';
import { getCarrito, guardarCarrito } from '../utils/storage-carrito';
import { getEntradas, guardarEntradas } from '../utils/storage-entradas';
import { FuncionButacaService } from './funcion-butaca.service';
import { getIdEstadia } from '../utils/storage-estadia';
import { CuponesDeClientesServices } from './cupones-de-clientes.services';
import { CuponesDeClientesVisualizacion } from '../models/cupones-de-clientes.model';
import { TipoCuponesEnum } from '../enums/tipo-cupones.enum';
import { TipoButacaService } from './tipo-butaca.service';
import { TipoButacaEnum } from '../enums/tipo-butaca.enum';

// Se provee en el componente Compra: nace al entrar a la compra y se destruye al salir
@Service({autoProvided: false})
export class CompraEnCursoService {

    private readonly funcionService = inject(FuncionService);
    private readonly formatoService = inject(FormatoService);
    private readonly productoCandyService = inject(ProductoCandyService);
    private readonly compraService = inject(CompraService);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly authService = inject(AuthService);
    private readonly clienteService = inject(ClienteService);
    private readonly snackBar = inject(SnackBarService);
    private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);
    private readonly tipoButacaService = inject(TipoButacaService);

    public readonly funcion = signal<FuncionVisualizacion|null>(null);
    public readonly formato = signal<FormatoModel|null>(null);
    public readonly recargoVip = signal(0);
    // El anonimo queda en 0: puede intentar canjear pero nunca le alcanza
    public readonly puntosCliente = signal(0);
    public readonly entradasEfectivo = signal(0);
    public readonly entradasCanje = signal(0);
    public readonly butacasElegidas = signal<ButacaModel[]>([]);
    public readonly productos = signal<ProductoCandyModel[]>([]);
    public readonly carrito = signal<ProductoCarritoModel[]>([]);
    public readonly cupones = signal<CuponesDeClientesVisualizacion[]>([]);
    // Lo elige en el modal al pagar. null: no aplica ningun cupon (no son acumulables)
    public readonly cuponElegido = signal<TipoCuponesEnum|null>(null);

    public get totalEntradas(): number {
        return this.entradasEfectivo() + this.entradasCanje();
    }

    public get totalEfectivo(): number {
        const candy = this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto)!.precio * (item.cantidad - item.cantidadCanje), 0);
        const recargos = this.butacasElegidas().filter(b => b.tipo === TipoButacaEnum.VIP).length * this.recargoVip();
        return this.entradasEfectivo() * this.formato()!.precio + recargos + candy;
    }

    public get totalPuntos(): number {
        const candy = this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto)!.puntos * item.cantidadCanje, 0);
        return this.entradasCanje() * this.formato()!.puntos + candy;
    }

    public get puntosRestantes(): number {
        return this.puntosCliente() - this.totalPuntos;
    }

    // Si recargo la pagina, recupera las entradas, el carrito y las butacas que ya tenia
    public async inicializar(idFuncion: string){

        this.funcion.set(await this.funcionService.getFuncionPorID(idFuncion));
        this.formato.set(await this.formatoService.getDatosFormato(this.funcion()!.formato));
        this.recargoVip.set(await this.tipoButacaService.getRecargoVIP());
        // En la eleccion de entradas todavia no hay estadia ni butacas
        if(getIdEstadia()){
            this.butacasElegidas.set((await this.funcionButacaService.getButacasPorMiEstadia()).map(b => b.butaca));
        }
        const entradas = getEntradas();
        this.entradasEfectivo.set(entradas.efectivo);
        this.entradasCanje.set(entradas.canje);
        this.carrito.set(getCarrito());
        await this.actualizarProductos();
        if(this.authService.rolUser === RolUsuarioEnum.CLIENTE){
            const idCliente = await this.authService.getIdUsuarioActual();
            this.puntosCliente.set((await this.clienteService.getClientePorID(idCliente!)).puntos);
            const cupones = await this.cuponesDeClientesService.getCuponesPorCliente(idCliente!);
            this.cupones.set(cupones.filter(cupon => cupon.cantidad > 0));
        }
    }

    // Si un producto del carrito se desactivo, se saca del carrito
    public async actualizarProductos(){
        this.productos.set(await this.productoCandyService.getAllDisponibles());
        this.carrito.update(carrito => carrito.filter(item => this.productos().some(p => p.id === item.idProducto)));
        guardarCarrito(this.carrito());
    }

    public getProducto(id: string){
        return this.productos().find(p => p.id === id);
    }

    private alcanzanPuntos(puntos: number): boolean {
        if(this.puntosRestantes < puntos){
            this.snackBar.error("No tenés puntos suficientes para canjearlo");
            return false;
        }
        return true;
    }

    private guardarEntradasEnStorage(){
        guardarEntradas({efectivo: this.entradasEfectivo(), canje: this.entradasCanje()});
    }

    public sumarEntrada(){
        this.entradasEfectivo.update(cantidad => cantidad + 1);
        this.guardarEntradasEnStorage();
    }

    public restarEntrada(){
        this.entradasEfectivo.update(cantidad => cantidad - 1);
        this.guardarEntradasEnStorage();
    }

    public canjearEntrada(){
        if(this.alcanzanPuntos(this.formato()!.puntos)){
            this.entradasCanje.update(cantidad => cantidad + 1);
            this.guardarEntradasEnStorage();
        }
    }

    public restarEntradaCanje(){
        this.entradasCanje.update(cantidad => cantidad - 1);
        this.guardarEntradasEnStorage();
    }

    private agregarAlCarrito(producto: ProductoCandyModel, esCanje: boolean){
        const item = this.carrito().find(i => i.idProducto === producto.id);
        if(item){
            item.cantidad += 1;
            item.cantidadCanje += esCanje ? 1 : 0;
            this.carrito.update(carrito => [...carrito]);
        }
        else{
            this.carrito.update(carrito => [...carrito, {idProducto: producto.id, cantidad: 1, cantidadCanje: esCanje ? 1 : 0}]);
        }
        guardarCarrito(this.carrito());
    }

    private quitarDelCarrito(item: ProductoCarritoModel, esCanje: boolean){
        item.cantidad -= 1;
        item.cantidadCanje -= esCanje ? 1 : 0;
        this.carrito.update(carrito => carrito.filter(i => i.cantidad > 0));
        guardarCarrito(this.carrito());
    }

    public sumarProducto(producto: ProductoCandyModel){
        this.agregarAlCarrito(producto, false);
    }

    public canjearProducto(producto: ProductoCandyModel){
        if(this.alcanzanPuntos(producto.puntos)){
            this.agregarAlCarrito(producto, true);
        }
    }

    public restarProducto(item: ProductoCarritoModel){
        this.quitarDelCarrito(item, false);
    }

    public restarProductoCanje(item: ProductoCarritoModel){
        this.quitarDelCarrito(item, true);
    }
}
