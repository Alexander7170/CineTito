import { Component, inject, signal } from '@angular/core';
import { FormatoService } from '../../../features/formato/formato.service';
import { FormatoModel } from '../../../features/formato/formato.model';
import { RouterLink } from '@angular/router';
import { TipoButacaService } from '../../../features/butacas/butaca-tipo/tipo-butaca.service';
import { TipoButacaModel } from '../../../features/butacas/butaca-tipo/tipo-butaca.model';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { TipoButacaEnum } from '../../../features/butacas/butaca-tipo/tipo-butaca.enum';
import { TipoButacaPipe, TipoCuponPipe } from '../../../shared/pipes';
import { CuponModel } from '../../../features/gestion-cupones/cupon/cupon.model';
import { CuponService } from '../../../features/gestion-cupones/cupon/cupon.service';
import { TipoCuponesEnum } from '../../../features/gestion-cupones/cupon/tipo-cupones.enum';
import { CuponesDeClientesServices } from '../../../features/gestion-cupones/cupones-de-clientes/cupones-de-clientes.services';
import { ClienteService } from '../../../features/gestion-usuarios/cliente/cliente.service';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';
@Component({
  imports: [RouterLink,Cargando,TipoButacaPipe,TipoCuponPipe,CargandoDirective],
  selector: 'app-valores-formatos',
  styleUrl: './valores-formatos.scss',
  templateUrl: './valores-formatos.html',
})
export class ValoresFormatos {
  
  private readonly formatosService = inject(FormatoService);
  private readonly tipoButacaService = inject(TipoButacaService);
  private readonly cuponService = inject(CuponService);
  private readonly cuponClienteService = inject(CuponesDeClientesServices);
  private readonly clienteService = inject(ClienteService);
  private readonly snackBar = inject(SnackBarService);
  private readonly logService = inject(LogService);

  protected tipoCupones = TipoCuponesEnum
  protected isLoading = signal(true);
  protected isLoadingGeneracionCupon = signal(false);
  protected formatos = signal<FormatoModel[]|null>(null);
  protected tipoButacas = signal<TipoButacaModel[]>([])
  protected readonly tipoButacaEnum = TipoButacaEnum;
  protected readonly cupones = signal<CuponModel[]>([]);

  public async setFormatos(){
    
    this.formatos.set(await this.formatosService.getAll());
  
  }

  public async setTipoButacas(){

    this.tipoButacas.set(await this.tipoButacaService.getAll());
  }

  public async setCupones(){

    this.cupones.set(await this.cuponService.getCupones());
  }

  public async generarCuponesMayores50(){
    this.isLoadingGeneracionCupon.set(true);
    const clienteModelVisualizacion = await this.clienteService.getClientesMayor50();
    const ids = clienteModelVisualizacion.map(cliente=>{return cliente.id})

    if(ids.length === 0){
      this.isLoadingGeneracionCupon.set(false);
      this.snackBar.error("No hay clientes mayores de 50 años");
      return;
    }

    await this.cuponClienteService.crearCuponMayorEdad(ids);
    await this.logService.crearMiLog(AccionLogEnum.GENERAR_CUPONES_MAYORES_50, `Clientes: ${ids.length}`);
    this.isLoadingGeneracionCupon.set(false);
    this.snackBar.exito(`Se generaron cupones para ${ids.length} clientes mayores de 50 años`);
  }


  async ngOnInit(){
    
    await this.setFormatos();
    await this.setTipoButacas();
    await this.setCupones();

    this.isLoading.set(false);
  
  }

}
