import { Component, computed, inject, signal } from '@angular/core';
import { PeliculaService } from '../../../features/pelicula/pelicula/pelicula.service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatFormField } from '@angular/material/select';
import { GeneroPeliculaEnum } from '../../../features/pelicula/pelicula-genero/genero-pelicula.enum';
import { KeyValuePipe } from '@angular/common';
import { TarjetaPelicula } from '../../../shared/components/tarjeta-pelicula/tarjeta-pelicula';
import { GeneroPipe } from '../../../shared/pipes';
import { ReseniaService } from '../../../features/resenia/resenia.service';
import { PeliculaModel } from '../../../features/pelicula/pelicula/pelicula.model';
import { Router, RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { EstadoPropuestaPipe } from '../../../shared/pipes';
import { UsuarioService } from '../../../features/gestion-usuarios/usuario/usuario.service';
import { RolUsuarioEnum } from '../../../features/gestion-usuarios/usuario/rol-usuario.enum';
import { PropuestaPeliculaService } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { PropuestaPeliculaTabla } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.tabla';
import { SnackBarService } from '../../../shared/services/snack-bar.service';
@Component({
  imports: [TarjetaPelicula, RouterLink, ReactiveFormsModule, MatSelectModule, MatInput, MatFormField, KeyValuePipe, GeneroPipe, Cargando, EstadoPropuestaPipe],
  selector: 'app-cartelera',
  styleUrl: './cartelera.scss',
  templateUrl: './cartelera.html',
})
export class Cartelera {

  private readonly peliculaService = inject(PeliculaService);
  private readonly reseniaService = inject(ReseniaService);

  protected readonly isLoading = signal(false);
  protected readonly generos = Object.values(GeneroPeliculaEnum)

  protected textoBuscado = signal("");
  protected generosElegidos = signal<GeneroPeliculaEnum[]>([]);
  protected cartelera = signal<PeliculaModel[]|null>(null);

  protected carteleraConFiltros= computed(()=> this.filtrarPeliculas())
  private canalRealTime: RealtimeChannel|null = null

  private readonly usuarioService = inject(UsuarioService);
  private readonly propuestaPeliculaService = inject(PropuestaPeliculaService);
  private readonly snackBar = inject(SnackBarService);
  private readonly router = inject(Router);
  private idCliente: string|null = null;
  protected propuestaPendiente = signal<PropuestaPeliculaTabla|null>(null);
  

  protected async actualizarCartelera(){    
    const cartelera = await this.peliculaService.getCartelera();
    await this.reseniaService.asignarPromediosAPeliculas(cartelera);
    this.cartelera.set(cartelera);
    
  }

  protected filtrarPeliculas():PeliculaModel[]{
    const cartelera = this.cartelera();
    if(!cartelera){
      return [];
    }

    const nombreAFiltrar = this.textoBuscado().toLowerCase().trim();
    const generosAFiltrar = this.generosElegidos();

    if(generosAFiltrar.length === 0){
        return cartelera.filter((p)=> p.nombre.toLowerCase().includes(nombreAFiltrar))
    }
    return cartelera.filter((p)=> p.nombre.toLowerCase().includes(nombreAFiltrar) && p.generos.some(g=>generosAFiltrar.includes(g)))

  }


  protected clickProponer(){
    if(!this.idCliente){
      this.snackBar.error("Las propuestas solo están disponibles para usuarios registrados");
      return;
    }
    this.router.navigateByUrl("/cliente/proponer-pelicula");
  }

  async ngOnInit(){
    this.isLoading.set(true);
    await this.actualizarCartelera();
    const usuario = await this.usuarioService.getUserLogueado();
    if(usuario?.rol === RolUsuarioEnum.CLIENTE){
      this.idCliente = usuario.id;
      this.propuestaPendiente.set(await this.propuestaPeliculaService.getMiPropuestaPendiente(usuario.id));
    }
    this.canalRealTime = this.peliculaService.suscribirseAPeliculas(() =>this.actualizarCartelera());
    this.isLoading.set(false);
  }

  ngOnDestroy(){
    if(this.canalRealTime){
      this.peliculaService.desuscribirse(this.canalRealTime);
      this.canalRealTime = null
    }
  }


}
