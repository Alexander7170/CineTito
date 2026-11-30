import { inject, Service, signal } from '@angular/core';
import { SnackBarService } from '../../shared/services/snack-bar.service';
import { FuncionVisualizacion } from '../funcion/dto/funcion-visualizacion.dto';
import { FormatoModel } from '../formato/formato.model';
import { ButacaModel } from '../butaca/butaca.model';
import { ProductoCandyModel } from '../producto-candy/producto-candy.model';
import { ProductoCarritoModel } from '../producto-candy/dto/producto-carrito.dto';
import { RolUsuarioEnum } from '../gestion-usuarios/usuario/rol-usuario.enum';
import { FuncionService } from '../funcion/funcion.service';
import { FormatoService } from '../formato/formato.service';
import { ProductoCandyService } from '../producto-candy/producto-candy.service';
import { CompraService } from './compra.service';
import { AuthService } from '../../core/supabase/auth.service';
import { ClienteService } from '../gestion-usuarios/cliente/cliente.service';
import { getCarrito, guardarCarrito } from '../../shared/services/storage-carrito';
import { getEntradas, guardarEntradas } from '../../shared/services/storage-entradas';
import { FuncionButacaService } from '../funcion-butaca/funcion-butaca.service';
import { getIdEstadia } from '../../shared/services/storage-estadia';
import { CuponesDeClientesServices } from '../cupones-de-clientes/cupones-de-clientes.services';
import { CuponesDeClientesVisualizacion } from '../cupones-de-clientes/dto/cupones-de-clientes-visualizacion.dto';
import { TipoCuponesEnum } from '../cupon/tipo-cupones.enum';
import { TipoButacaService } from '../butaca-tipo/tipo-butaca.service';
import { TipoButacaEnum } from '../butaca-tipo/tipo-butaca.enum';
import { PeliculaFormatoService } from '../pelicula/pelicula-formato/pelicula-formato.service';
import { EntradaCreacion } from '../entrada/dto/entrada-creacion.dto';
import { DetalleCompraCandyCreacion } from '../detalle-compra-candy/dto/detalle-compra-candy-creacion.dto';
import { canjeCandyCreacion } from '../canje-candy/dto/canje-candy-creacion.dto';
import { CompraCreacion } from './dto/compra-creacion.dto';
import { UsuarioService } from '../gestion-usuarios/usuario/usuario.service';

// Se provee en el componente Compra: nace al entrar a la compra y se destruye al salir
@Service({autoProvided: false})
export class CompraEnCursoService {

    private readonly funcionService = inject(FuncionService);
    private readonly formatoService = inject(FormatoService);
    private readonly productoCandyService = inject(ProductoCandyService);
    private readonly funcionButacaService = inject(FuncionButacaService);
    private readonly usuarioService = inject(UsuarioService);
    private readonly clienteService = inject(ClienteService);
    private readonly snackBar = inject(SnackBarService);
    private readonly cuponesDeClientesService = inject(CuponesDeClientesServices);
    private readonly tipoButacaService = inject(TipoButacaService);
    private readonly peliculaFormatoService = inject(PeliculaFormatoService);

    public readonly funcion = signal<FuncionVisualizacion|null>(null);
    public readonly formato = signal<FormatoModel|null>(null);
    // Precio de preventa o el normal del formato (ver PeliculaFormatoService.getPrecioEntrada)
    public readonly precioEntrada = signal(0);
    public readonly recargoVip = signal(0);
    // El anonimo queda en 0: puede intentar canjear pero nunca le alcanza
    public readonly puntosCliente = signal(0);
    public readonly creditoCliente = signal(0);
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
        return this.entradasEfectivo() * this.precioEntrada() + recargos + candy;
    }

    public get totalPuntos(): number {
        const candy = this.carrito().reduce((total, item) => total + this.getProducto(item.idProducto)!.puntos * item.cantidadCanje, 0);
        return this.entradasCanje() * this.formato()!.puntos + candy;
    }

    // Las primeras entradasCanje butacas se pagan con los puntos del formato, el resto con plata.
    // A las VIP canjeadas igual se les cobra el recargo en plata
    public get entradas(): EntradaCreacion[] {
        return this.butacasElegidas().map((b, i) => {
            const esCanje = i < this.entradasCanje();
            const recargo = b.tipo === TipoButacaEnum.VIP ? this.recargoVip() : 0;
            return {
                id_butaca: b.id,
                id_funcion: this.funcion()!.id,
                monto_abonado: (esCanje ? 0 : this.precioEntrada()) + recargo,
                puntos_abonados: esCanje ? this.formato()!.puntos : 0
            };
        });
    }

    // Lo pagado con plata va a detalle_compras_candy y lo canjeado a canjes_candy
    public get detallesCandy(): DetalleCompraCandyCreacion[] {
        return this.carrito().filter(item => item.cantidad - item.cantidadCanje > 0).map(item => ({
            id_producto_candy: item.idProducto,
            cantidad: item.cantidad - item.cantidadCanje,
            precio_unitario: this.getProducto(item.idProducto)!.precio
        }));
    }

    public get canjesCandy(): canjeCandyCreacion[] {
        return this.carrito().filter(item => item.cantidadCanje > 0).map(item => ({
            id_producto: item.idProducto,
            cantidad: item.cantidadCanje,
            valor_punto_unitario: this.getProducto(item.idProducto)!.puntos
        }));
    }

    // El descuento del cupon solo se aplica a lo pagado con plata, no a los canjes
    public get descuento(): number {
        const cupon = this.cupones().find(c => c.tipo_cupon === this.cuponElegido());
        return cupon ? Math.round(this.totalEfectivo * cupon.cupon.descuento / 100) : 0;
    }

    // El credito se usa automaticamente y paga lo que queda despues del descuento del cupon
    public get creditoUsado(): number {
        return Math.min(this.creditoCliente(), this.totalEfectivo - this.descuento);
    }

    public async armarCompra(): Promise<CompraCreacion> {
        const usuario = await this.usuarioService.getUserLogueado()
        return {
            id_cliente: usuario? usuario.id:null,
            codigo: crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
            tipo_cupon: this.cuponElegido(),
            descuento: this.descuento,
            credito_usado: this.creditoUsado
        };
    }

    public get puntosRestantes(): number {
        return this.puntosCliente() - this.totalPuntos;
    }

    // Si recargo la pagina, recupera las entradas, el carrito y las butacas que ya tenia
    public async inicializar(idFuncion: string){

        const usuario = await this.usuarioService.getUserLogueado();

        this.funcion.set(await this.funcionService.getPorID(idFuncion));
        this.formato.set(await this.formatoService.getDatosFormato(this.funcion()!.formato));
        const funcion = this.funcion()!;
        this.precioEntrada.set(await this.peliculaFormatoService.getPrecioEntrada(funcion.pelicula.id, funcion.formato, funcion.pelicula.fecha_estreno, this.formato()!.precio));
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
        if(usuario?.rol === RolUsuarioEnum.CLIENTE){
            const cliente = await this.clienteService.getClientePorID(usuario.id); // Creo que el id del cliente es igual al del usuario
            this.puntosCliente.set(cliente.puntos);
            this.creditoCliente.set(cliente.credito);
            const cupones = await this.cuponesDeClientesService.getCuponesPorCliente(usuario.id);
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
