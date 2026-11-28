import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EstadiaCompraService } from '../../features/estadia-compra/estadia-compra.service';
import { getIdEstadia, guardarIdEstadia } from '../../shared/services/storage-estadia';
import { ModalError } from '../../shared/components/modal-error/modal-error';
import { limpiarCarrito } from '../../shared/services/storage-carrito';
import { limpiarEntradas } from '../../shared/services/storage-entradas';
import { MatIconModule } from '@angular/material/icon';
import { ModalService } from '../../shared/services/modal.service';
import { SnackBarService } from '../../shared/services/snack-bar.service';
import { Cargando } from '../../shared/components/cargando/cargando';
import { CompraEnCursoService } from '../../features/compra/compra-en-curso.service';
import { CompraService } from '../../features/compra/compra.service';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { ResumenCompra } from './components/resumen-compra/resumen-compra';
import { ModalCupones } from './components/modal-cupones/modal-cupones';
import { CuponesDeClientesVisualizacion } from '../../features/cupones-de-clientes/dto/cupones-de-clientes-visualizacion.dto';
import { TipoCuponesEnum } from '../../features/cupon/tipo-cupones.enum';

@Component({
  imports: [RouterOutlet, MatIconModule, Cargando, ResumenCompra],
  providers: [CompraEnCursoService],
  selector: 'app-compra',
  styleUrl: './compra.scss',
  templateUrl: './compra.html',
})
export class Compra {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private estadiaCompraService = inject(EstadiaCompraService);
  private compraService = inject(CompraService);
  protected compraEnCurso = inject(CompraEnCursoService);
  private modal = inject(MatDialog);
  private modalService = inject(ModalService);
  private snackBar = inject(SnackBarService);
  protected pasoActual = signal(1);
  // Los pasos se muestran recien cuando los datos de la compra estan cargados
  protected isLoadingInit = signal(true);
  protected isLoadingPago = signal(false);
  protected segundosRestantes = signal(0);
  private intervalo: ReturnType<typeof setInterval> | null = null;
  private vigencia = 0;

  // Formato mm:ss para mostrar en pantalla
  protected get tiempoRestante(): string {
    const minutos = Math.floor(this.segundosRestantes() / 60);
    const segundos = this.segundosRestantes() % 60;
    return `${minutos}:${segundos.toString().padStart(2, '0')}`;
  }

  // Cada ruta hija dice en su data que paso es (ver compra.routes.ts)
  // Al volver a las entradas se pierde la estadia: se liberan las butacas y el tiempo arranca de nuevo en butacas
  protected async actualizarPaso(){
    this.pasoActual.set(this.route.firstChild?.snapshot.data['paso']);
    if(this.pasoActual() === 1 && getIdEstadia()){
      this.detenerTemporizador();
      this.compraEnCurso.butacasElegidas.set([]);
      await this.estadiaCompraService.eliminarMiEstadia();
    }
  }

  // La estadia (y su tiempo) empieza recien cuando va a elegir las butacas
  protected async avanzar(){
    if(this.pasoActual() === 1){
      const estadia = await this.estadiaCompraService.crear();
      guardarIdEstadia(estadia.id);
      this.iniciarTemporizador(estadia.vigencia);
      this.router.navigate(['butacas'], {relativeTo: this.route});
    }
    else if(this.pasoActual() === 2){
      this.router.navigate(['candy'], {relativeTo: this.route});
    }
    else{
      this.elegirCuponYPagar();
    }
  }

  private elegirCuponYPagar(){
    if(this.compraEnCurso.cupones().length === 0){
      this.pagar();
      return;
    }
    this.modal.open<ModalCupones, CuponesDeClientesVisualizacion[], TipoCuponesEnum|null>(ModalCupones, {
      data: this.compraEnCurso.cupones()
    }).afterClosed().subscribe(tipoCupon => {
      // undefined: cancelo, sigue en el candy sin pagar
      if(tipoCupon === undefined){
        return;
      }
      this.compraEnCurso.cuponElegido.set(tipoCupon);
      this.pagar();
    });
  }

  private async pagar(){
    this.isLoadingPago.set(true);
    try{
      const compra = await this.compraEnCurso.armarCompra();
      const idCompra = await this.compraService.confirmarCompra(compra, this.compraEnCurso.entradas, this.compraEnCurso.detallesCandy, this.compraEnCurso.canjesCandy, this.compraEnCurso.totalPuntos);
      if(compra.credito_usado > 0){
        this.snackBar.exito(`Se usaron $${compra.credito_usado} de tu crédito disponible`, 5);
      }
      this.router.navigateByUrl(`/cliente/compra/${idCompra}`);
    }
    catch(error){
      if(error instanceof EstadiaVencidaError){
        this.avisarEstadiaVencida();
        return;
      }
      throw error;
    }
  }

  // El temporizador muestra el tiempo que le queda en verdad, no siempre 5 minutos
  private iniciarTemporizador(vigencia: string){
    this.vigencia = new Date(vigencia).getTime();
    this.segundosRestantes.set(Math.floor((this.vigencia - Date.now()) / 1000));
    // Se recalcula con la vigencia: con la pestaña oculta el navegador ejecuta el intervalo menos seguido
    this.intervalo = setInterval(() => {
      this.segundosRestantes.set(Math.floor((this.vigencia - Date.now()) / 1000));
      if(this.segundosRestantes() <= 0){
        this.detenerTemporizador();
        this.avisarEstadiaVencida();
      }
    }, 1000);
  }

  private detenerTemporizador(){
    if(this.intervalo){
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }

  // Al salir de la compra, ngOnDestroy elimina la estadia y se liberan las butacas
  private salir(){
    this.router.navigateByUrl('/cliente/home');
  }

  // Salir pierde las butacas y el carrito: se confirma antes
  protected async clickSalir(){
    if(await this.modalService.confirmar("¿Querés salir de la compra? Se van a liberar tus butacas y se va a vaciar el carrito.")){
      this.salir();
    }
  }

  private avisarEstadiaVencida(){
    this.detenerTemporizador();
    this.modal.open(ModalError, {
      disableClose: true,
      data: "Tu estadía venció. Se terminó el tiempo para completar tu compra y se liberaron tus butacas."
    }).afterClosed().subscribe(() => this.salir());
  }

  async ngOnInit(){
    // Si recargo la pagina ya tiene el id guardado y sigue con la misma estadia
    const idEstadia = getIdEstadia();
    if(idEstadia){
      const estadia = await this.estadiaCompraService.getEstadiaPorId(idEstadia);
      // Si recargo la pagina y su estadia ya se vencio, perdio su lugar
      if(!estadia || new Date(estadia.vigencia) <= new Date()){
        this.salir();
        return;
      }
      this.iniciarTemporizador(estadia.vigencia);
    }
    // Sin estadia no puede estar en butacas ni en candy (por ejemplo si entro directo por la URL)
    else if(this.route.firstChild?.snapshot.data['paso'] > 1){
      await this.router.navigate(['entradas'], {relativeTo: this.route});
    }
    await this.compraEnCurso.inicializar(this.route.snapshot.paramMap.get('id')!);
    this.isLoadingInit.set(false);
  }

  // Solo se ejecuta cuando sale de la compra, al recargar la pagina no pasa por aca
  async ngOnDestroy(){
    this.detenerTemporizador();
    limpiarCarrito();
    limpiarEntradas();
    const idEstadia = getIdEstadia();
    if(idEstadia){
      await this.estadiaCompraService.eliminarMiEstadia();
    }
  }
}
