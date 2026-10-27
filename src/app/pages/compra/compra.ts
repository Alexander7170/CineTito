import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EstadiaCompraService } from '../../services/estadia-compra.service';
import { eliminarIdEstadia, getIdEstadia, guardarIdEstadia } from '../../utils/sessionStorageButacas';
import { ModalError } from '../../components/modal-error/modal-error';
import { eliminarCarrito } from '../../utils/sessionStorageCarrito';

@Component({
  imports: [RouterOutlet],
  selector: 'app-compra',
  styleUrl: './compra.scss',
  templateUrl: './compra.html',
})
export class Compra {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private estadiaCompraService = inject(EstadiaCompraService);
  private modal = inject(MatDialog);
  protected pasoActual = signal(1);
  // Los pasos se muestran recien cuando la estadia esta guardada
  protected hayEstadia = signal(false);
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
  protected actualizarPaso(){
    this.pasoActual.set(this.route.firstChild?.snapshot.data['paso']);
  }

  private iniciarTemporizador(){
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

  private avisarEstadiaVencida(){
    this.modal.open(ModalError, {
      disableClose: true,
      data: {titulo: "Tu estadía venció", mensaje: "Se terminó el tiempo para completar tu compra y se liberaron tus butacas."}
    }).afterClosed().subscribe(() => this.salir());
  }

  async ngOnInit(){
    // Si recargo la pagina ya tiene el id guardado y sigue con la misma estadia
    const idEstadia = getIdEstadia();
    const estadia = idEstadia ? await this.estadiaCompraService.getEstadiaPorId(idEstadia) : await this.estadiaCompraService.crear();

    // Si recargo la pagina y su estadia ya se vencio, perdio su lugar
    if(!estadia || new Date(estadia.vigencia) <= new Date()){
      this.salir();
      return;
    }
    guardarIdEstadia(estadia.id);
    // El temporizador muestra el tiempo que le queda en verdad, no siempre 5 minutos
    this.vigencia = new Date(estadia.vigencia).getTime();
    this.segundosRestantes.set(Math.floor((this.vigencia - Date.now()) / 1000));
    this.iniciarTemporizador();
    this.hayEstadia.set(true);
  }

  // Solo se ejecuta cuando sale de la compra, al recargar la pagina no pasa por aca
  async ngOnDestroy(){
    this.detenerTemporizador();
    eliminarCarrito();
    const idEstadia = getIdEstadia();
    if(idEstadia){
      eliminarIdEstadia();
      await this.estadiaCompraService.eliminar(idEstadia);
    }
  }
}
