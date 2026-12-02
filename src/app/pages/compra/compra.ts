import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ReservaButacaService } from '../../features/flujo-compra/estadia-compra/reserva-butaca.service';
import { ModalError } from '../../shared/components/modal-error/modal-error';
import { MatIconModule } from '@angular/material/icon';
import { ModalService } from '../../shared/services/modal.service';
import { Cargando } from '../../shared/components/cargando/cargando';
import { CompraEnCursoService } from '../../features/flujo-compra/compra/compra-en-curso.service';
import { EstadiaVencidaError } from '../../core/errores-propios/estadia-vencida.error';
import { ReservaButacaModel } from '../../features/flujo-compra/estadia-compra/reserva-butaca.model';
import { PeliculaService } from '../../features/pelicula/pelicula/pelicula.service';
import { PeliculaModel } from '../../features/pelicula/pelicula/pelicula.model';
import { FuncionService } from '../../features/funcion/funcion.service';
import { FuncionModel } from '../../features/funcion/funcion.model';
import { DatePipe } from '@angular/common';
import { DiaSemanaPipe, HorarioPipe, IdiomaPipe } from '../../shared/pipes';

@Component({
  imports: [RouterOutlet, MatIconModule, Cargando, DatePipe, DiaSemanaPipe, HorarioPipe, IdiomaPipe],
  providers: [CompraEnCursoService],
  selector: 'app-compra',
  styleUrl: './compra.scss',
  templateUrl: './compra.html',
})
export class Compra {

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly reservaButacaService = inject(ReservaButacaService);
  private readonly peliculaService = inject(PeliculaService);
  private readonly funcionService = inject(FuncionService);

  protected compraEnCurso = inject(CompraEnCursoService);

  private modal = inject(MatDialog);
  private modalService = inject(ModalService);

  
  protected funcionSeleccionada = signal<FuncionModel|null>(null); 
  protected peliculaSeleccionada = signal<PeliculaModel|null>(null)
  
  protected reserva = signal<ReservaButacaModel|null>(null)
  
  protected isLoadingInit = signal(true);
  protected segundosRestantes = signal(0);
  private intervalo: ReturnType<typeof setInterval> | null = null;
  private vigencia = 0;

  


  // Formato mm:ss para mostrar en pantalla
  protected getTiempoRestante(): string {
    const minutos = Math.floor(this.segundosRestantes() / 60);
    const segundos = this.segundosRestantes() % 60;
    return `${minutos}:${segundos.toString().padStart(2, '0')}`;
  }

  // El temporizador muestra el tiempo que le queda en verdad, no siempre 5 minutos
  private iniciarTemporizadorDeReserva(){
    
    const reserva = this.reserva();
    if(!reserva) throw new EstadiaVencidaError()
    
    this.vigencia = reserva.fechaVencimiento.getTime();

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

  private salir(){
    this.router.navigateByUrl('/cliente/home');
  }

  async ngOnInit(){

    let reserva = await this.reservaButacaService.getMiReserva();

    if(!reserva){
      reserva = await this.reservaButacaService.crearNumeroReserva();
    }

    this.reserva.set(reserva);

    this.iniciarTemporizadorDeReserva();

    const idFuncion = this.route.snapshot.paramMap.get("id");
    if(!idFuncion) throw new Error("El id de la funcion no puede ser null")
    
    const funcion = await this.funcionService.getPorID(idFuncion)

    const pelicula = await this.peliculaService.getPorID(funcion.peliculaId);

    this.peliculaSeleccionada.set(pelicula);
    this.funcionSeleccionada.set(funcion);
    this.isLoadingInit.set(false);
  }

  // Solo se ejecuta cuando sale de la compra, al recargar la pagina no pasa por aca
  async ngOnDestroy(){

    this.detenerTemporizador();
    await this.reservaButacaService.eliminarMiReserva();
    
  }
}
