import { Component, inject, signal } from '@angular/core';
import { FuncionButacaModel } from '../../../features/funcion-butaca/funcion-butaca.model';
import { FuncionButacaVisualizacion } from '../../../features/funcion-butaca/dto/funcion-butaca-visualizacion.dto';
import { FuncionButacaService } from '../../../features/funcion-butaca/funcion-butaca.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { RealtimeChannel } from '@supabase/supabase-js';
import { getIdEstadia } from '../../../shared/services/storage-estadia';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { ModalError } from '../../../shared/components/modal-error/modal-error';
import { ModalService } from '../../../shared/services/modal.service';
import { EstadiaVencidaError } from '../../../core/errores-propios/estadia-vencida.error';
import { CompraEnCursoService } from '../../../features/compra/compra-en-curso.service';
import { TipoButacaEnum } from '../../../features/butaca-tipo/tipo-butaca.enum';
import { TipoButacaPipe } from '../../../shared/pipes';
@Component({
  imports: [Cargando, MatIconModule, TipoButacaPipe],
  selector: 'app-butacas',
  styleUrl: './butacas.scss',
  templateUrl: './butacas.html',
})
export class Butacas {

  protected isLoadingPage = signal(false)
  protected butacas = signal<FuncionButacaVisualizacion[]>([]);
  protected readonly tipoButacaEnum = TipoButacaEnum;
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private funcionButacaService = inject(FuncionButacaService);
  private compraEnCurso = inject(CompraEnCursoService);
  private modal = inject(MatDialog);
  private modalService = inject(ModalService);
  private snackBar = inject(SnackBarService);
  private canal:RealtimeChannel|null = null;
  // Compra solo muestra este componente cuando el id ya esta guardado
  protected get idEstadia(): string {
    return getIdEstadia()!;
  }

  protected get primeraFila(): FuncionButacaVisualizacion[] {
    return this.butacas().filter((b) => b.butaca.letra_fila === this.butacas()[0].butaca.letra_fila);
  }

  protected volver(){
    this.router.navigateByUrl(`/cliente/pelicula/${this.compraEnCurso.funcion()!.pelicula.id}`);
  }

  // Compra elimina la estadia al llegar a las entradas
  protected async clickVolverAEntradas(){
    if(await this.modalService.confirmar("Si volvés a la elección de entradas, vas a perder tu estadía y se van a liberar tus butacas.")){
      this.router.navigate(['../entradas'], {relativeTo: this.route});
    }
  }

  private async actualizarButacas(): Promise<void>{
    const butacas = await this.funcionButacaService.getButacasPorFuncion(this.compraEnCurso.funcion()!.id);
    // Ordenadas por fila y columna: el mapa arma cada fila en el orden en que vienen
    butacas.sort((a, b) => a.butaca.letra_fila.localeCompare(b.butaca.letra_fila) || a.butaca.numero_columna - b.butaca.numero_columna);
    this.butacas.set(butacas);
    this.compraEnCurso.butacasElegidas.set(butacas.filter(b => b.id_estadia_compra === this.idEstadia).map(b => b.butaca));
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

    // Doble click mientras se espera la respuesta de la primera
    if(this.compraEnCurso.butacasElegidas().some(b => b.id === butaca.butaca.id)){
      return;
    }

    // Una butaca por entrada
    if(this.compraEnCurso.butacasElegidas().length >= this.compraEnCurso.totalEntradas){
      this.snackBar.error(`Ya elegiste las ${this.compraEnCurso.totalEntradas} butacas de tus entradas`);
      return;
    }

    // Se suma antes de esperar a la base: si no, los clicks rapidos pasan el limite antes de que llegue el realtime
    this.compraEnCurso.butacasElegidas.update(butacas => [...butacas, butaca.butaca]);

    const butacaFuncionModel: FuncionButacaModel = {
      id_butaca: butaca.butaca.id,
      id_funcion: butaca.id_funcion,
      id_estadia_compra: this.idEstadia
    }

    try{
      await this.funcionButacaService.marcarButacaComoReservada(butacaFuncionModel);
    }
    catch(error){
      await this.actualizarButacas();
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
      data: "Tu estadía venció. Se terminó el tiempo para elegir tus butacas y se liberaron."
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
