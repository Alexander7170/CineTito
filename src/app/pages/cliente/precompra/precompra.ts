import { Component, inject, signal } from '@angular/core';
import { FuncionService } from '../../../features/funcion/funcion.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { DiaSemanaPipe, HorarioPipe, IdiomaPipe } from '../../../shared/pipes';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../shared/directives/cargando.directive';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReseniaService } from '../../../features/resenia/resenia.service';
import { isFechaEstrenoFutura, isPeliculaEnPreventa, tienePreventa } from '../../../shared/helpers/fechas';
import { TarjetaPelicula } from '../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { FuncionModel } from '../../../features/funcion/funcion.model';
import { ReseniaModel } from '../../../features/resenia/resenia.model';

@Component({
  imports: [IdiomaPipe, Cargando, CargandoDirective, DatePipe, DiaSemanaPipe, HorarioPipe, MatIconModule, TarjetaPelicula],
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

  protected pelicula = signal<PeliculaModel|null>(null);
  protected funcionesDePeli = signal<FuncionModel[]|null>(null);

  protected isIdNull = signal(false);
  protected isIdNoExiste = signal(false)
  protected isLoadingInit = signal(false);
  protected isLoadingCompra = signal(false);
  protected hayLugarEnEsaFuncion = signal(true);
  protected reseniasDePeli = signal<ReseniaModel[]>([]);

  protected readonly estrellas = [1, 2, 3, 4, 5];
  protected readonly isPeliculaEnPreventa = isPeliculaEnPreventa;
  protected readonly isFechaEstrenoFutura = isFechaEstrenoFutura;
  protected readonly tienePreventa = tienePreventa;

  protected diasDisponibles = signal<Date[]>([]);
  protected diaElegido = signal<Date|null>(null);
  protected funcionesDelDia = signal<FuncionModel[]>([]);
  protected funcionElegida = signal<FuncionModel|null>(null);


  protected elegirDia(dia: Date){

    this.diaElegido.set(dia);
    this.funcionElegida.set(null);
    this.funcionesDelDia.set(this.funcionesDePeli()!.filter(funcion => funcion.fechaInicio.toDateString() === dia.toDateString()));
  }

  protected async reservarEntradas(){

      const idFuncionElegida = this.funcionElegida()!.id

      this.isLoadingCompra.set(true);
      const hayLugarEnEsaFuncion = await this.funcionService.hayLugar(idFuncionElegida);
      if(hayLugarEnEsaFuncion){
        this.router.navigateByUrl(`/compra/${idFuncionElegida}/butacas`)
      }else{
        this.hayLugarEnEsaFuncion.set(false);
      }

      this.isLoadingCompra.set(false)

    }

  async ngOnInit(){

    const idPelicula = this.route.snapshot.paramMap.get("id");

    if(!idPelicula){
      this.isIdNull.set(true);
      return ;
    }

    this.isLoadingInit.set(true);
    const pelicula = await this.peliculaService.getPorID(idPelicula);
    this.pelicula.set(pelicula);

    await this.reseniaService.asignarPromediosAPeliculas([pelicula]);
    
    //Cargo las resenias de la pelicula
    const resenia = await this.reseniaService.getPorPeli(idPelicula);
    this.reseniasDePeli.set(resenia);

    try{
      const funciones = await this.funcionService.getFuncionesEnVentaPorPelicula(pelicula);
      this.funcionesDePeli.set(funciones);

      const dias: Date[] = [];
      for(const funcion of funciones){
        const dia = new Date(funcion.fechaInicio);
        dia.setHours(0, 0, 0, 0);
        if(!dias.some((d) => d.getTime() === dia.getTime())){
          dias.push(dia);
        }
      }
      this.diasDisponibles.set(dias);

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
