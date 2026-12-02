import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { EstadoCompraEnum } from '../../../features/flujo-compra/compra/estado-compra.enum';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { getTotalCompra } from '../../../shared/helpers/calcular-total-compra';
import { descargarPDFInforme } from '../../../shared/helpers/manejador-pdf';
import { descargarExcelInforme } from '../../../shared/helpers/manejador-excel';

@Component({
  imports: [ReactiveFormsModule, MatInput, MatFormFieldModule, CargandoDirective, DatePipe],
  selector: 'app-informes',
  styleUrl: './informes.scss',
  templateUrl: './informes.html',
})
export class Informes {

  private readonly fb = inject(FormBuilder);
  private readonly compraService = inject(CompraService);

  protected isLoading = signal(false);
  // Hasta que no se genera un informe, se muestra el formulario
  protected isInformeGenerado = signal(false);

  protected fechaInforme = signal<Date|null>(null);
  protected entradasVendidas = signal(0);
  protected totalEntradas = signal(0);
  protected totalCandy = signal(0);
  protected totalCombos = signal(0);
  protected totalDescuentos = signal(0);
  protected totalFacturado = signal(0);
  protected totalCanceladas = signal(0);
  protected totalCredito = signal(0);

  // Las canceladas no se facturan, pero su plata entro ese dia y quedo como credito. El credito usado no es plata nueva
  protected get plataIngresada(): number {
    return this.totalFacturado() + this.totalCanceladas() - this.totalCredito();
  }

  protected formInforme = this.fb.group({
    fecha: ["", Validators.required],
  })
  protected formControls = this.formInforme.controls;


  protected async clickGenerarInforme(){

    if(this.formInforme.invalid){
      this.formInforme.markAllAsTouched();
      return;
    }

    // El input date da "aaaa-mm-dd"; con la hora explicita se toma en hora local y no en UTC
    const fecha = this.formControls.fecha.value!;
    const desde = new Date(`${fecha}T00:00:00`);
    const hasta = new Date(`${fecha}T23:59:59.999`);

    this.isLoading.set(true);
    // Se factura cuando se paga: cuentan las abonadas y las ya validadas, no las canceladas ni expiradas
    const compras = [
      ...await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.ABONADA, desde, hasta),
      ...await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.VALIDADA, desde, hasta),
    ];
    const comprasCanceladas = await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.CANCELADA, desde, hasta);

    // Mismo calculo que calcularTotalCompra, pero separado en partes para mostrar el desglose
    const entradas = compras.flatMap(compra => compra.entradas);
    const detallesCandy = compras.flatMap(compra => compra.detalle_compras_candy);
    const detallesCombos = compras.flatMap(compra => compra.detalle_compras_combos);

    this.fechaInforme.set(desde);
    this.entradasVendidas.set(entradas.length);
    this.totalEntradas.set(entradas.reduce((total, e) => total + e.monto_abonado, 0));
    this.totalCandy.set(detallesCandy.reduce((total, d) => total + d.importe, 0));
    this.totalCombos.set(detallesCombos.reduce((total, c) => total + c.precio_unitario * c.cantidad, 0));
    this.totalDescuentos.set(compras.reduce((total, compra) => total + compra.descuento, 0));
    this.totalFacturado.set(compras.reduce((total, compra) => total + getTotalCompra(compra), 0));
    this.totalCanceladas.set(comprasCanceladas.reduce((total, compra) => total + getTotalCompra(compra), 0));
    this.totalCredito.set([...compras, ...comprasCanceladas].reduce((total, compra) => total + compra.credito_usado, 0));

    this.isInformeGenerado.set(true);
    this.isLoading.set(false);
  }

  protected clickNuevoInforme(){
    this.formInforme.reset();
    this.isInformeGenerado.set(false);
  }

  protected clickExportarPDF(){
    descargarPDFInforme(this.fechaInforme()!, this.entradasVendidas(), this.totalEntradas(),
      this.totalCandy(), this.totalCombos(), this.totalDescuentos(), this.totalFacturado(), this.totalCanceladas(), this.totalCredito());
  }

  protected clickExportarExcel(){
    descargarExcelInforme(this.fechaInforme()!, this.entradasVendidas(), this.totalEntradas(),
      this.totalCandy(), this.totalCombos(), this.totalDescuentos(), this.totalFacturado(), this.totalCanceladas(), this.totalCredito());
  }

}
