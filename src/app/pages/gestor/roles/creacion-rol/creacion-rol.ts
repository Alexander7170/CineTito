import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { ZonaPipe } from '../../../../shared/pipes';
import { SnackBarService } from '../../../../shared/services/snack-bar.service';
import { RolesConZonaService } from '../../../../features/roles-usuarios/roles-con-zonas.service';
import { ZonasEnum } from '../../../../features/roles-usuarios/zonas.enum';
import { CrearRolDTO } from '../../../../features/roles-usuarios/dto/crear-rol-dto';
import { RolNombreRepetidoError } from '../../../../core/errores-propios/rol-nombre-repetido.error';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, MatCheckboxModule, CargandoDirective, ZonaPipe],
  selector: 'app-creacion-rol',
  styleUrl: './creacion-rol.scss',
  templateUrl: './creacion-rol.html',
})
export class CreacionRol {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly rolesConZonaService = inject(RolesConZonaService);
  private readonly snackBar = inject(SnackBarService);
  private readonly logService = inject(LogService);
  private readonly zonaPipe = new ZonaPipe();

  protected readonly zonas = Object.values(ZonasEnum);
  protected isCreando = signal(false);

  protected formRol = this.fb.group({
    nombre: ["", [Validators.required, Validators.maxLength(50)]],
    zonas: [[] as ZonasEnum[], Validators.required],
  });
  protected controlesFormulario = this.formRol.controls;


  protected estaMarcada(zona: ZonasEnum): boolean {
    return this.controlesFormulario.zonas.value!.includes(zona);
  }

  protected cambiarZona(zona: ZonasEnum, marcada: boolean){
    const actuales = this.controlesFormulario.zonas.value!;
    this.controlesFormulario.zonas.setValue(this.zonas.filter(z => z === zona ? marcada : actuales.includes(z)));
    this.controlesFormulario.zonas.markAsTouched();
  }

  protected async crearRol(){

    if(this.formRol.invalid){
      this.formRol.markAllAsTouched();
      return;
    }

    const rol: CrearRolDTO = {
      nombreRol: this.controlesFormulario.nombre.value!.trim(),
      zonas: this.controlesFormulario.zonas.value!,
    };

    this.isCreando.set(true);
    try{
      await this.rolesConZonaService.crearUnNuevoRol(rol);
      await this.logService.crearMiLog(AccionLogEnum.CREAR_ROL, `Rol: ${rol.nombreRol} · Zonas: ${rol.zonas.map(zona => this.zonaPipe.transform(zona)).join(", ")}`);
      this.snackBar.exito(`Rol "${rol.nombreRol}" creado`);
      this.salir();
    }
    catch(error){
      if(!(error instanceof RolNombreRepetidoError)) throw error;
      this.snackBar.error(error.message, 5);
      this.isCreando.set(false);
    }
  }

  protected salir(){
    this.router.navigateByUrl("/gestor/roles");
  }

}
