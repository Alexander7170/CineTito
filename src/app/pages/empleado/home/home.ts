import { afterNextRender, Component, inject, Injector, OnDestroy, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Html5Qrcode } from 'html5-qrcode';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { CompraVisualizacion } from '../../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { ClienteService } from '../../../features/gestion-usuarios/cliente/cliente.service';
import { getTotalCompra } from '../../../shared/helpers/calcular-total-compra';
import { LogService } from '../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../features/gestion-log/accion-log.enum';
import { CompraValidadaError } from '../../../core/errores-propios/errores-de-compra/compra-validada.error';
import { CompraFueraDeHorarioPermitidoError } from '../../../core/errores-propios/errores-de-compra/compra-fuera-horario-permitido.error';
import { CompraCanceladaError } from '../../../core/errores-propios/errores-de-compra/compra-cancelada.error';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, Cargando, CargandoDirective, DatePipe, HorarioPipe, IdiomaPipe],
  selector: 'app-empleado-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnDestroy {

  private readonly compraService = inject(CompraService);
  private readonly clienteService = inject(ClienteService);
  private readonly logService = inject(LogService);

  private readonly fb = inject(FormBuilder);
  private readonly injector = inject(Injector);
  protected isModoQR = signal(false);
  protected isBuscando = signal(false);
  protected isValidando = signal(false);
  protected isValidada = signal(false);
  protected mensajeError = signal<string|null>(null);
  protected compra = signal<CompraVisualizacion|null>(null);

  protected formCodigo = this.fb.group({
    codigo: ["", Validators.required]
  });
  protected controlesFormulario = this.formCodigo.controls;

  private lector: Html5Qrcode|null = null;

  // Al empleado solo le importa cuanto entregar: lo comprado y lo canjeado del mismo producto van en una sola fila
  protected get candyAEntregar(): {nombre: string, cantidad: number}[] {
    const compra = this.compra()!;
    const candy = new Map<string, {nombre: string, cantidad: number}>();
    for(const detalle of compra.detalle_compras_candy){
      candy.set(detalle.id_producto_candy, {nombre: detalle.producto.nombre, cantidad: detalle.cantidad});
    }
    for(const canje of compra.canjes_candy){
      const cantidadComprada = candy.get(canje.id_producto)?.cantidad ?? 0;
      candy.set(canje.id_producto, {nombre: canje.producto.nombre, cantidad: cantidadComprada + canje.cantidad});
    }
    return [...candy.values()];
  }

  protected async clickModoCodigo(){
    await this.detenerLector();
    this.isModoQR.set(false);
  }

  protected clickModoQR(){
    this.limpiar();
    this.isModoQR.set(true);
    // El div del lector esta dentro de un @if: hay que esperar a que Angular lo dibuje para prender la camara
    afterNextRender(() => this.iniciarLector(), {injector: this.injector});
  }

  private async iniciarLector(){

    this.lector = new Html5Qrcode("lector-qr");
    try{
      await this.lector.start({facingMode: "environment"}, {fps: 10, qrbox: 220}, (codigo) => this.leerQR(codigo), undefined);
    }
    catch{
      this.lector = null;
      this.mensajeError.set("No se pudo acceder a la cámara");
    }
  }

  // El QR tiene adentro el codigo de la compra
  private async leerQR(codigo: string){

    // El lector puede leer el mismo QR varias veces antes de frenarse, solo se usa la primera
    if(!this.lector){
      return;
    }
    await this.detenerLector();
    this.isModoQR.set(false);
    this.controlesFormulario.codigo.setValue(codigo);
    await this.buscarCompra();
  }

  private async detenerLector(){

    const lector = this.lector;
    this.lector = null;
    if(lector?.isScanning){
      await lector.stop();
    }
  }

  protected async buscarCompra(){

    if(this.formCodigo.invalid){
      this.formCodigo.markAllAsTouched();
      return;
    }

    this.mensajeError.set(null);
    this.compra.set(null);
    this.isValidada.set(false);
    this.isBuscando.set(true);

    // Los codigos se generan en mayusculas
    const codigo = this.controlesFormulario.codigo.value!.trim().toUpperCase();
    const compra = await this.compraService.getPorCodigo(codigo);
    if(!compra){
      this.mensajeError.set(`No existe una compra con el código ${codigo}`);
    }
    this.compra.set(compra);
    this.isBuscando.set(false);
  }

  
  protected async validarCompra(){

    const compra = this.compra()
    if(!compra){
      throw new Error("Compra es null");
    }

    this.isValidando.set(true);
    try {
      await this.compraService.validarCompra(compra.id);
      await this.logService.crearMiLog(AccionLogEnum.VALIDAR_COMPRA, `Código: ${compra.codigo}`)
      if(compra.cliente){
        await this.clienteService.updatePuntos(compra.cliente.id, compra.cliente.puntos + getTotalCompra(compra))
      }
      this.isValidada.set(true);
    } catch (error) {
        if(error instanceof CompraValidadaError) this.mensajeError.set("No se puede validar una compra que ya esta validada");
        else if(error instanceof CompraFueraDeHorarioPermitidoError) this.mensajeError.set("No se puede validar la compra, tiene que estar dentro de 2 horas antes de inicio de funcion");
        else if(error instanceof CompraCanceladaError) this.mensajeError.set("No se puede validar la compra porque esta actualmente cancelada");
        else throw error
    }finally{
      this.isValidando.set(false);
    }
    
  }

  protected limpiar(){
    this.compra.set(null);
    this.mensajeError.set(null);
    this.isValidada.set(false);
    this.formCodigo.reset();
  }

  async ngOnDestroy(){
    await this.detenerLector();
  }

}
