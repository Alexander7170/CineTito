import { Component, inject, signal } from '@angular/core';
import { FuncionButacaModel, FuncionButacaVisualizacion } from '../../../models/funcion-butaca.model';
import { FuncionButacaService } from '../../../services/funcion-butaca.service';
import { ActivatedRoute, Router } from '@angular/router';
import { esFormatoUUIDCorrecto } from '../../../utils/verificarFormatoUUID';
import { FuncionVisualizacion } from '../../../models/funcion.model';
import { FuncionService } from '../../../services/funcion.service';
import { Cargando } from '../../../components/cargando/cargando';
import { RealtimeChannel } from '@supabase/supabase-js';
import { getIdEstadia } from '../../../utils/storage-estadia';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { ModalError } from '../../../components/modal-error/modal-error';
import { EstadiaVencidaError } from '../../../erroresPropios/EstadiaVencida';
import { FormatoService } from '../../../services/formato.service';
import { CompraService } from '../../../services/compra.service';
import { getCarrito } from '../../../utils/storage-carrito';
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
  private modal = inject(MatDialog);
  private formatoService = inject(FormatoService);
  private compraService = inject(CompraService);
  private canal:RealtimeChannel|null = null;
  protected precioEntrada = signal(0);
  protected isLoadingPago = signal(false);
  // Si volvio desde el candy con productos en el carrito, tiene que pagar desde el candy (ahi ve el total completo)
  protected hayProductosEnCarrito = getCarrito().length > 0;
  // Compra solo muestra este componente cuando el id ya esta guardado
  protected get idEstadia(): string {
    return getIdEstadia()!;
  }

  protected get primeraFila(): FuncionButacaVisualizacion[] {
    return this.butacas().filter((b) => b.butaca.letra_fila === this.butacas()[0].butaca.letra_fila);
  }

  protected get butacasSeleccionadas(): FuncionButacaVisualizacion[] {
    return this.butacas().filter((b) => b.id_estadia_compra === this.idEstadia);
  }

  protected tengoButacasSeleccionadas(): boolean{
    return this.butacasSeleccionadas.length > 0;
  }

  protected get total(): number {
    return this.butacasSeleccionadas.length * this.precioEntrada();
  }

  protected volver(){
    this.router.navigateByUrl(`/cliente/pelicula/${this.funcion()!.pelicula.id}`);
  }

  protected irACandy(){
    this.router.navigate(['../candy'], {relativeTo: this.route});
  }

  protected async pagar(){
    this.isLoadingPago.set(true);
    try{
      const idCompra = await this.compraService.confirmarCompra(this.idEstadia, []);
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
    this.precioEntrada.set((await this.formatoService.getDatosFormato(this.funcion()!.formato)).precio);

    await this.actualizarButacas();
    this.isLoadingPage.set(false);
    this.canal = this.funcionButacaService.suscribirseAPeliculas(()=>this.actualizarButacas());
  }

  ngOnDestroy(){
    if(this.canal){
      this.funcionButacaService.desuscribirse(this.canal);
    }
  }

}
