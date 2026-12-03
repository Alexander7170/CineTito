import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { ZonaPipe } from '../../../shared/pipes';
import { UsuarioService } from '../../../features/gestion-usuarios/usuario/usuario.service';
import { UsuarioModel } from '../../../features/gestion-usuarios/usuario/usuario.model';
import { ZonasEnum } from '../../../features/roles-usuarios/zonas.enum';

@Component({
  imports: [RouterLink, Cargando, ZonaPipe],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {

  private readonly usuarioService = inject(UsuarioService);

  protected isLoadingPage = signal(true);
  protected usuario = signal<UsuarioModel|null>(null);

  protected readonly zonas: Record<ZonasEnum, {ruta: string, descripcion: string}> = {
    ZONA_PELICULAS: {ruta: "/administrador/peliculas", descripcion: "Cargá películas nuevas, editá las que ya están y revisá las propuestas de los clientes."},
    ZONA_FUNCIONES: {ruta: "/administrador/funciones", descripcion: "Programá las funciones en las salas, de a una o muchas de una vez."},
    ZONA_FORMATOS: {ruta: "/administrador/valores-formatos", descripcion: "Precios y puntos de cada formato, el recargo VIP y los cupones."},
    ZONA_CANDY: {ruta: "/administrador/candy", descripcion: "Los productos del candy: precios, puntos y cuáles están a la venta."},
    ZONA_PANEL_LOG: {ruta: "/administrador/panel-log", descripcion: "Quién hizo qué y cuándo dentro del administrador."},
    ZONA_INFORMES: {ruta: "/administrador/informes", descripcion: "La facturación de cada día, para exportar a PDF o Excel."},
    ZONA_COMBOS: {ruta: "/administrador/combos", descripcion: "Los combos de entradas y candy, y sus precios."},
    ZONA_ESTADISTICAS: {ruta: "/administrador/estadisticas", descripcion: "Las películas más vistas y el candy más vendido de la semana o del mes."},
  };

  async ngOnInit(){
    this.usuario.set(await this.usuarioService.getUserLogueado());
    this.isLoadingPage.set(false);
  }

}
