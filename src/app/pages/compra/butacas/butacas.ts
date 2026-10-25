import { Component, inject, signal } from '@angular/core';
import { FuncionButacaModel, FuncionButacaVisualizacion } from '../../../models/funcion-butaca.model';
import { FuncionButacaService } from '../../../services/funcion-butaca.service';
import { ActivatedRoute, Router } from '@angular/router';
import { esFormatoUUIDCorrecto } from '../../../utils/verificarFormatoUUID';
import { FuncionVisualizacion } from '../../../models/funcion.model';
import { FuncionService } from '../../../services/funcion.service';
import { EstadiaCompraService } from '../../../services/estadia-compra.service';
import { Cargando } from '../../../components/cargando/cargando';
import { RealtimeChannel } from '@supabase/supabase-js';
import { getIdEstadia } from '../../../utils/sessionStorageButacas';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { ModalError } from '../../../components/modal-error/modal-error';
import { EstadiaVencidaError } from '../../../erroresPropios/EstadiaVencida';
@Component({
  imports: [Cargando, MatIconModule],
  selector: 'app-butacas',
  styleUrl: './butacas.scss',
  templateUrl: './butacas.html',
})
export class Butacas {

  protected isLoadingPage = signal(false)
  protected butacas = signal<FuncionButacaVisualizacion[]>([]);
  
  protected funcion = signal<FuncionVisualizacion|null>(null);
  protected isError = signal(false);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private funcionButacaService = inject(FuncionButacaService);
  private funcionService = inject(FuncionService);
  private estadiaCompraService = inject(EstadiaCompraService);
  private modal = inject(MatDialog);
  private canal:RealtimeChannel|null = null;
  protected segundosRestantes = signal(0);
  private intervalo: ReturnType<typeof setInterval> | null = null;
  // Compra solo muestra este componente cuando el id ya esta guardado
  protected get idEstadia(): string {
    return getIdEstadia()!;
  }

  protected get primeraFila(): FuncionButacaVisualizacion[] {
    return this.butacas().filter((b) => b.butaca.letra_fila === this.butacas()[0].butaca.letra_fila);
  }

  // Formato mm:ss para mostrar en pantalla
  protected get tiempoRestante(): string {
    const minutos = Math.floor(this.segundosRestantes() / 60);
    const segundos = this.segundosRestantes() % 60;
    return `${minutos}:${segundos.toString().padStart(2, '0')}`;
  }

  private iniciarTemporizador(){
    this.intervalo = setInterval(() => {
      this.segundosRestantes.update(s => s - 1);
      // Al salir de la compra, Compra elimina la estadia y se liberan las butacas
      if(this.segundosRestantes() <= 0){
        this.detenerTemporizador();
        this.volver();
      }
    }, 1000);
  }

  private detenerTemporizador(){
    if(this.intervalo){
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }

  protected tengoButacasSeleccionadas(): boolean{
    return this.butacas().some((b) => b.id_estadia_compra === this.idEstadia);
  }

  protected volver(){
    this.router.navigateByUrl(`/cliente/pelicula/${this.funcion()!.pelicula.id}`);
  }

  protected continuar(){
    this.router.navigate(['../candy'], {relativeTo: this.route});
  }

  private async actualizarButacas(): Promise<void>{
    const butacas = await this.funcionButacaService.getButacasDeFuncion(this.funcion()!.id);
    // Ordenadas por fila y columna: el mapa arma cada fila en el orden en que vienen
    butacas.sort((a, b) => a.butaca.letra_fila.localeCompare(b.butaca.letra_fila) || a.butaca.numero_columna - b.butaca.numero_columna);
    this.butacas.set(butacas);
  }

  protected async clickButaca(butaca:FuncionButacaVisualizacion){
    if(butaca.id_estadia_compra){
      await this.eliminarReserva(butaca);

    }
    else{
      await this.reservarButaca(butaca);
    }
  }

  protected async reservarButaca(butaca:FuncionButacaVisualizacion){

    if(butaca.id_estadia_compra ){
      throw new Error("Butaca Ya esta reservada");
    }

    const butacaFuncionModel: FuncionButacaModel = {
      id_butaca: butaca.butaca.id,
      id_funcion: butaca.id_funcion,
      id_estadia_compra: this.idEstadia
    }

    try{
      await this.funcionButacaService.marcarButacaComoReservada(butacaFuncionModel);
    }
    catch(error){
      if(error instanceof EstadiaVencidaError){
        this.avisarEstadiaVencida();
        return;
      }
      throw error;
    }

  }

  // Perdio su lugar: se le avisa y al cerrar el modal sale de la compra
  private avisarEstadiaVencida(){
    this.detenerTemporizador();
    this.modal.open(ModalError, {
      disableClose: true,
      data: {titulo: "Tu estadía venció", mensaje: "Se terminó el tiempo para elegir tus butacas y se liberaron."}
    }).afterClosed().subscribe(() => this.volver());
  }

  protected async eliminarReserva(butaca:FuncionButacaVisualizacion){

    if(!butaca.id_estadia_compra){
        throw new Error("La butaca no esta reservada");
    }
    if(butaca.id_estadia_compra !== this.idEstadia){
        throw new Error("Esa butaca esta ocupada por otra persona, vos no las podes eliminar");
    }

    const butacaFuncionModel: FuncionButacaModel = {
      id_butaca: butaca.butaca.id,
      id_funcion: butaca.id_funcion,
      id_estadia_compra: null
    }
    await this.funcionButacaService.eliminarReserva(butacaFuncionModel);

  }

  async ngOnInit(){
    this.isLoadingPage.set(true)
    const id = this.route.snapshot.paramMap.get("id");

    if(!id || !esFormatoUUIDCorrecto(id)){
      this.isError.set(true);
    }
    this.funcion.set(await this.funcionService.getFuncionPorID(id!))

    // Si recargo la pagina y su estadia ya se vencio, perdio su lugar
    const estadia = await this.estadiaCompraService.getEstadiaPorId(this.idEstadia);
    if(!estadia || new Date(estadia.vigencia) <= new Date()){
      this.volver();
      return;
    }
    // El temporizador muestra el tiempo que le queda en verdad, no siempre 5 minutos
    this.segundosRestantes.set(Math.floor((new Date(estadia.vigencia).getTime() - Date.now()) / 1000));
    this.iniciarTemporizador();

    await this.actualizarButacas();
    this.isLoadingPage.set(false);
    this.canal = this.funcionButacaService.suscribirseAPeliculas(()=>this.actualizarButacas());
  }

  ngOnDestroy(){
    this.detenerTemporizador();
    if(this.canal){
      this.funcionButacaService.desuscribirse(this.canal);
    }
  }

}
