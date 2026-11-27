import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PeliculaVisualizacion } from '../../../features/pelicula/dto/pelicula-visualizacion.dto';
import { PeliculaService } from '../../../features/pelicula/pelicula.service';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { FuncionVisualizacion } from '../../../features/funcion/dto/funcion-visualizacion.dto';
import { ClasificacionPipe, DiaSemanaPipe, DuracionPipe, GeneroPipe, HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReseniaService } from '../../../features/resenia/resenia.service';
import { isFechaEstrenoFutura, isPeliculaEnPreventa, tienePreventa } from '../../../shared/helpers/fechas';

@Component({
  imports: [ClasificacionPipe, GeneroPipe, DuracionPipe, IdiomaPipe, Cargando, DatePipe, DiaSemanaPipe, HorarioPipe, RouterLink, MatIconModule],
  selector: 'app-precompra',
  styleUrl: './precompra.scss',
  templateUrl: './precompra.html',
})
export class Precompra {

  
  private readonly funcionService = inject(FuncionService);
  private readonly peliculaService = inject(PeliculaService);
  private readonly reseniaService = inject(ReseniaService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router);
  protected pelicula = signal<PeliculaVisualizacion|null>(null);
  protected funcionesDePeli = signal<FuncionVisualizacion[]|null>(null);

  protected isIdNull = signal(false);
  protected isIdNoExiste = signal(false)
  protected isLoadingInit = signal(false);
  protected isLoadingCompra = signal(false);
  protected isFuncionDisponible = signal(true);
  protected readonly estrellas = [1, 2, 3, 4, 5];
  protected readonly isPeliculaEnPreventa = isPeliculaEnPreventa;
  protected readonly isFechaEstrenoFutura = isFechaEstrenoFutura;
  protected readonly tienePreventa = tienePreventa;

  // Dias (sin repetir) que tienen funciones, a las 00:00
  protected diasDisponibles = signal<Date[]>([]);
  protected diaElegido = signal<Date|null>(null);
  // Funciones del dia elegido agrupadas por idioma: cada array es un grupo (ej: Castellano)
  protected funcionesDelDia = signal<FuncionVisualizacion[][]>([]);
  // La funcion que el usuario eligio. Hasta que no elija una, "Comprar entradas" esta deshabilitado
  protected funcionElegida = signal<FuncionVisualizacion|null>(null);


  protected elegirDia(dia: Date){

    this.diaElegido.set(dia);
    // Al cambiar de dia, la funcion elegida (si habia) ya no se ve, asi que se descarta
    this.funcionElegida.set(null);

    const grupos = new Map<string, FuncionVisualizacion[]>();
    for(const funcion of this.funcionesDePeli()!){
      // toDateString compara solo dia, mes y año
      if(new Date(funcion.fecha_inicio).toDateString() === dia.toDateString()){
        grupos.set(funcion.idioma, [...(grupos.get(funcion.idioma) ?? []), funcion]);
      }
    }
    this.funcionesDelDia.set([...grupos.values()]);
  }

  protected async comprarEntradas(){

    try{
      this.isLoadingCompra.set(true);
      this.isFuncionDisponible.set(await this.funcionService.isDisponible(this.funcionElegida()!.id))
      if(this.isFuncionDisponible()){
        this.router.navigateByUrl(`/compra/${this.funcionElegida()!.id}`)
      }
    }
    finally{
      this.isLoadingCompra.set(false)
    }
  }

  async ngOnInit(){

    const idPelicula = this.route.snapshot.paramMap.get("id");

    if(!idPelicula){
      this.isIdNull.set(true);
      return ;
    }

    try{

      this.isLoadingInit.set(true);
      const pelicula = await this.peliculaService.getPorID(idPelicula);
      await this.reseniaService.asignarPromediosAPeliculas([pelicula]);
      this.pelicula.set(pelicula);
      const funciones = await this.funcionService.getDisponiblesVentaPorPelicula(pelicula);
      this.funcionesDePeli.set(funciones);

      const dias: Date[] = [];
      for(const funcion of funciones){
        const dia = new Date(funcion.fecha_inicio);
        dia.setHours(0, 0, 0, 0);
        if(!dias.some((d) => d.getTime() === dia.getTime())){
          dias.push(dia);
        }
      }
      this.diasDisponibles.set(dias);

      // Arranca mostrando el primer dia que tiene funciones
      if(dias.length > 0){
        this.elegirDia(dias[0]);
      }
    }

    catch(error){
      if(error instanceof IdNoExiste){
        this.isIdNoExiste.set(true);
      }
      else{
        throw error;
      }
    }
    finally{
      this.isLoadingInit.set(false);
    }

  }
}
