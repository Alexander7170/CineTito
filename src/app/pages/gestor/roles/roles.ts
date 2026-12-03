import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../../shared/components/cargando/cargando';
import { ZonaPipe } from '../../../shared/pipes';
import { RolesConZonaService } from '../../../features/roles-usuarios/roles-con-zonas.service';
import { RolConZonasModel } from '../../../features/roles-usuarios/rol-con-zonas.model';

@Component({
  imports: [RouterLink, Cargando, ZonaPipe],
  selector: 'app-roles',
  styleUrl: './roles.scss',
  templateUrl: './roles.html',
})
export class Roles {

  private readonly rolesConZonaService = inject(RolesConZonaService);

  protected isLoadingPage = signal(true);
  protected roles = signal<RolConZonasModel[]>([]);

  async ngOnInit(){
    this.roles.set(await this.rolesConZonaService.getRolesConZonas());
    this.isLoadingPage.set(false);
  }

}
