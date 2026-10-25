import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../../services/producto-candy.service';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaProductoCandyEnum } from '../../../../enums/categoria-producto-candy.enum';
import { numeroEntero } from '../../../../validaciones/numeroEntero';
import { MatInput } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ProductoCandyCreacion } from '../../../../models/producto-candy.model';
import { CategoriaProductoCandyPipe } from '../../../../pipes/categoria-producto-candy-pipe';

@Component({
  imports: [ReactiveFormsModule, MatInput, MatSelectModule, MatFormFieldModule, CategoriaProductoCandyPipe],
  selector: 'app-creacion-candy',
  styleUrl: './creacion-candy.scss',
  templateUrl: './creacion-candy.html',
  host: { '(document:paste)': 'pegoImagen($event)' },
})
export class CreacionCandy {
  private router = inject(Router);
  private productoCandyService = inject(ProductoCandyService);
  private fb = inject(FormBuilder)
  
  protected categorias = Object.values(CategoriaProductoCandyEnum);
  protected isLoadingPage = signal(false);
  protected isLoadingCreate = signal(false);
  protected isError = signal(false);
  protected urlPrevia = signal<string|null>(null)

  protected formCreacion = this.fb.group({

    nombre: ["",Validators.required],
    descripcion: ["", Validators.required],
    categoria: [null as null|CategoriaProductoCandyEnum, Validators.required],
    precio: [null as null|number,[Validators.required, Validators.min(1)]],
    puntos: [null as null|number,[Validators.required, numeroEntero, Validators.min(1)]],
    file: [null as null|File, Validators.required]
  })
  protected formControls = this.formCreacion.controls;



  protected salir(){
    this.router.navigateByUrl("administrador/candy");
  }

  /* Boton de prueba: llena el formulario con datos de ejemplo (la imagen se elige a mano) */
  protected clickRellenarPrueba(){
    this.formCreacion.patchValue({
      nombre: "Pochoclos grandes",
      descripcion: "Balde de pochoclos con manteca",
      categoria: CategoriaProductoCandyEnum.POCHOCLOS,
      precio: 5000,
      puntos: 50
    });
  }


  protected async clickCrearProducto():Promise<void>{

    if(this.formCreacion.invalid){
      this.formCreacion.markAllAsTouched();
      return;
    }

    const productoACrear: ProductoCandyCreacion = {
      nombre: this.formControls.nombre.value!,
      descripcion: this.formControls.descripcion.value!,
      categoria: this.formControls.categoria.value!,
      precio: this.formControls.precio.value!,
      puntos: this.formControls.puntos.value!,
      file: this.formControls.file.value!
    }

    this.isLoadingCreate.set(true);
    await this.productoCandyService.crear(productoACrear)
    this.isLoadingCreate.set(false);
    this.salir();
  }

  protected clickElegirImgSistema(e: Event){

    const files = (e.target as HTMLInputElement).files!
    this.formControls.file.setValue(files[0]);
    this.formControls.file.markAsTouched();
    this.urlPrevia.set(URL.createObjectURL(files[0]));
  }


  protected pegoImagen(e: ClipboardEvent){
    for (const item of e.clipboardData!.items) {
      if (item.type.startsWith('image/')) {
        this.formControls.file.setValue(item.getAsFile());
        this.formControls.file.markAsTouched();
        this.urlPrevia.set(URL.createObjectURL(item.getAsFile()!));
        return;
      }
    }
  }

  


}
