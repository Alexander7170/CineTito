import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { EstadoPropuestaPipe } from '../../../shared/pipes';
import { AuthService } from '../../../core/supabase/auth.service';
import { PropuestaPeliculaService } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.service';
import { PropuestaPeliculaTabla } from '../../../features/pelicula/propuesta-pelicula/propuesta-pelicula.tabla';
import { EstadoPropuestaEnum } from '../../../features/pelicula/propuesta-pelicula/estado-propuesta.enum';

@Component({
  imports: [Cargando, DatePipe, RouterLink, EstadoPropuestaPipe],
  selector: 'app-mis-propuestas',
  styleUrl: './mis-propuestas.scss',
  templateUrl: './mis-propuestas.html',
})
export class MisPropuestas {

  private readonly authService = inject(AuthService);
  private readonly propuestaPeliculaService = inject(PropuestaPeliculaService);

  protected isLoading = signal(true);
  protected propuestas = signal<PropuestaPeliculaTabla[]>([]);

  protected get tienePendiente(): boolean {
    return this.propuestas().some(propuesta => propuesta.estado === EstadoPropuestaEnum.PENDIENTE);
  }

  async ngOnInit(){
    const idCliente = await this.authService.getIdUserLogueado();
    this.propuestas.set(await this.propuestaPeliculaService.getMisPropuestas(idCliente!));
    this.isLoading.set(false);
  }

}
