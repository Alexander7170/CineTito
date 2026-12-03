import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { CompraVisualizacion } from '../../../features/flujo-compra/compra/dto/compra-visualizacion.dto';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { HorarioPipe, IdiomaPipe, TipoCuponPipe } from '../../../shared/pipes';
import { esFormatoUUIDCorrecto } from '../../../shared/helpers/verificar-formato-uuid';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { generarCodigoQR } from '../../../shared/helpers/manejador-qr';
import { descargarPDFCompra } from '../../../shared/helpers/manejador-pdf';
import { getTotalCompra } from '../../../shared/helpers/calcular-total-compra';
import { getPuntosCompra } from '../../../shared/helpers/calcular-puntos-compra';

@Component({
  imports: [Cargando, DatePipe, HorarioPipe, IdiomaPipe, RouterLink, TipoCuponPipe],
  selector: 'app-ver-compra',
  styleUrl: './ver-compra.scss',
  templateUrl: './ver-compra.html',
})
export class VerCompra {

  private readonly compraService = inject(CompraService);
  private readonly route = inject(ActivatedRoute);
  protected compra = signal<CompraVisualizacion|null>(null);
  protected isLoadingInit = signal(true);
  protected isIdNoExiste = signal(false);
  // Imagen del QR (data URL) generada a partir del codigo de la compra
  protected codigoQR = signal('');

  protected get total(): number {
    return getTotalCompra(this.compra()!);
  }

  protected get totalPuntos(): number {
    return getPuntosCompra(this.compra()!);
  }

  protected get subtotalEntradas(): number {
    return this.compra()!.entradas.reduce((total, e) => total + e.monto_abonado, 0);
  }

  protected get subtotalPuntosEntradas(): number {
    return this.compra()!.entradas.reduce((total, e) => total + e.puntos_abonados, 0);
  }

  protected get subtotalCandy(): number {
    return this.compra()!.detalle_compras_candy.reduce((total, d) => total + d.importe, 0);
  }

  protected get subtotalPuntosCandy(): number {
    return this.compra()!.canjes_candy.reduce((total, c) => total + c.valor_punto_unitario * c.cantidad, 0);
  }

  protected async descargarPDF(){
    await descargarPDFCompra(this.compra()!, this.total);
  }

  async ngOnInit(){

    const id = this.route.snapshot.paramMap.get("id");

    if(!id || !esFormatoUUIDCorrecto(id)){
      this.isIdNoExiste.set(true);
      this.isLoadingInit.set(false);
      return;
    }

    try{
      const compra = await this.compraService.getPorId(id);
      this.compra.set(compra);
      this.codigoQR.set(await generarCodigoQR(compra.codigo));
    }
    catch(error){
      if(!(error instanceof IdNoExiste)){
        throw error;
      }
      this.isIdNoExiste.set(true);
    }
    this.isLoadingInit.set(false);
  }

}
