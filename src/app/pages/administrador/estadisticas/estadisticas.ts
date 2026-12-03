import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
// Libreria de graficos. Instalacion: npm i chart.js
// "chart.js/auto" registra solo todos los tipos de grafico (barras, torta, lineas...), no hay que configurar nada mas
import Chart from 'chart.js/auto';
import { CompraService } from '../../../features/flujo-compra/compra/compra.service';
import { EstadoCompraEnum } from '../../../features/flujo-compra/compra/estado-compra.enum';
import { Cargando } from '../../../shared/components/cargando/cargando';

@Component({
  imports: [Cargando],
  selector: 'app-estadisticas',
  styleUrl: './estadisticas.scss',
  templateUrl: './estadisticas.html',
})
export class Estadisticas {

  private readonly compraService = inject(CompraService);

  // Los <canvas> del HTML, donde Chart.js dibuja cada grafico
  private readonly canvasPeliculas = viewChild.required<ElementRef<HTMLCanvasElement>>('graficoPeliculas');
  private readonly canvasCandy = viewChild.required<ElementRef<HTMLCanvasElement>>('graficoCandy');
  private graficoPeliculas: Chart | null = null;
  private graficoCandy: Chart | null = null;

  protected isLoading = signal(true);
  protected diasPeriodo = signal(7);
  protected hayVistas = signal(true);
  protected hayVentasCandy = signal(true);


  protected async elegirPeriodo(dias: number){
    this.diasPeriodo.set(dias);
    await this.cargarGraficos();
  }

  private async cargarGraficos(){

    this.isLoading.set(true);

    const hasta = new Date();
    const desde = new Date();
    desde.setDate(desde.getDate() - this.diasPeriodo());

    await this.cargarGraficoPeliculas(desde, hasta);
    await this.cargarGraficoCandy(desde, hasta);

    this.isLoading.set(false);
  }

  private async cargarGraficoPeliculas(desde: Date, hasta: Date){

    // Una pelicula se considera vista cuando la compra fue validada
    const compras = await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.VALIDADA, desde, hasta);

    // Cada entrada es una persona que vio la pelicula
    const vistasPorPelicula = new Map<string, number>();
    for(const entrada of compras.flatMap(compra => compra.entradas)){
      const nombre = entrada.funcion_butaca.funcion.pelicula.nombre;
      vistasPorPelicula.set(nombre, (vistasPorPelicula.get(nombre) ?? 0) + 1);
    }

    this.hayVistas.set(vistasPorPelicula.size > 0);
    this.graficoPeliculas?.destroy();
    this.graficoPeliculas = this.dibujarGrafico(this.canvasPeliculas(), vistasPorPelicula, 'Vistas', '--color-pasto');
  }

  private async cargarGraficoCandy(desde: Date, hasta: Date){

    // Vendido = pagado: cuentan las abonadas y las validadas. Los canjes con puntos no son ventas
    const compras = [
      ...await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.ABONADA, desde, hasta),
      ...await this.compraService.getPorEstadoEntreFechas(EstadoCompraEnum.VALIDADA, desde, hasta),
    ];

    const vendidosPorProducto = new Map<string, number>();
    for(const detalle of compras.flatMap(compra => compra.detalle_compras_candy)){
      const nombre = detalle.producto.nombre;
      // Se suma la cantidad: un detalle de "Pochoclos x3" son 3 vendidos
      vendidosPorProducto.set(nombre, (vendidosPorProducto.get(nombre) ?? 0) + detalle.cantidad);
    }

    this.hayVentasCandy.set(vendidosPorProducto.size > 0);
    this.graficoCandy?.destroy();
    this.graficoCandy = this.dibujarGrafico(this.canvasCandy(), vendidosPorProducto, 'Unidades vendidas', '--color-trigo');
  }

  // Grafico de barras ordenado de mayor a menor. Lo usan los dos graficos, solo cambian los datos y el color.
  // Antes de llamarlo hay que destruir el grafico anterior: Chart.js no deja dibujar dos en el mismo canvas
  private dibujarGrafico(canvas: ElementRef<HTMLCanvasElement>, cantidadPorNombre: Map<string, number>, etiqueta: string, variableColor: string): Chart {

    const ordenados = [...cantidadPorNombre].sort((a, b) => b[1] - a[1]);

    // Los colores salen de las variables de styles.scss
    const estilos = getComputedStyle(document.documentElement);
    const colorBarras = estilos.getPropertyValue(variableColor).trim();
    const textoTierra = estilos.getPropertyValue('--color-tierra').trim();
    const lineasPaja = estilos.getPropertyValue('--color-paja-borde').trim();
    const fuente = { family: "'Zilla Slab', Georgia, serif", size: 15, weight: 600 };

    return new Chart(canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: ordenados.map(o => o[0]),     // nombre al costado de cada barra
        datasets: [{
          label: etiqueta,
          data: ordenados.map(o => o[1]),     // largo de cada barra, en el mismo orden que labels
          backgroundColor: colorBarras,
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 32,
        }],
      },
      options: {
        indexAxis: 'y',               // barras horizontales: los nombres largos se leen mejor
        maintainAspectRatio: false,   // toma el alto del contenedor (.grafico en el scss)
        plugins: {
          legend: { display: false },
          tooltip: { titleFont: fuente, bodyFont: fuente },
        },
        scales: {
          y: { ticks: { color: textoTierra, font: fuente }, grid: { display: false } },
          // precision 0: solo numeros enteros
          x: { beginAtZero: true, ticks: { color: textoTierra, font: fuente, precision: 0 }, grid: { color: lineasPaja } },
        },
      },
    });
  }

  // Se usa AfterViewInit y no OnInit porque recien aca existen los <canvas> en la pagina
  async ngAfterViewInit(){
    await this.cargarGraficos();
  }

  ngOnDestroy(){
    this.graficoPeliculas?.destroy();
    this.graficoCandy?.destroy();
  }

}
