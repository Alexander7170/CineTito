import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { UsuarioModel } from '../../../../../features/gestion-usuarios/usuario/usuario.model';
import { RolConZonasModel } from '../../../../../features/roles-usuarios/rol-con-zonas.model';

@Component({
  imports: [ReactiveFormsModule, MatDialogClose, MatFormFieldModule, MatSelectModule],
  selector: 'app-modal-asignar-rol',
  styleUrl: './modal-asignar-rol.scss',
  templateUrl: './modal-asignar-rol.html',
})
export class ModalAsignarRol {

  protected data = inject<{usuario: UsuarioModel, roles: RolConZonasModel[]}>(MAT_DIALOG_DATA);
  protected rolElegido = new FormControl<string|null>(this.data.usuario.rol_admin?.id ?? null);

}
