import { Component, inject, signal } from '@angular/core';
import { ProductoCandyService } from '../../../../features/producto-candy/producto-candy.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaProductoCandyEnum } from '../../../../features/producto-candy/categoria-producto-candy.enum';
import { numeroEntero } from '../../../../shared/validaciones/numero-entero';
import { MatInput } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ProductoCandyCreacion } from '../../../../features/producto-candy/dto/producto-candy-creacion.dto';
import { ProductoCandyModel } from '../../../../features/producto-candy/producto-candy.model';
import { ProductoCandyUpdate } from '../../../../features/producto-candy/dto/producto-candy-update.dto';
import { CategoriaProductoCandyPipe } from '../../../../shared/pipes/categoria-producto-candy-pipe';
import { SnackBarService } from '../../../../shared/services/snack-bar.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { esFormatoUUIDCorrecto } from '../../../../shared/helpers/verificar-formato-uuid';
import { Cargando } from '../../../../shared/components/cargando/cargando';
import { CargandoDirective } from '../../../../shared/directives/cargando.directive';
import { LogService } from '../../../../features/gestion-log/log.service';
import { AccionLogEnum } from '../../../../features/gestion-log/accion-log.enum';

@Component({
  imports: [ReactiveFormsModule, MatInput, MatSelectModule, MatFormFieldModule, CategoriaProductoCandyPipe, MatCheckboxModule, Cargando, CargandoDirective],
  selector: 'app-form-producto-candy',
  styleUrl: './form-producto-candy.scss',
  templateUrl: './form-producto-candy.html',
  host: { '(document:paste)': 'pegoImagen($event)' },
})
export class FormProductoCandy {
  private router = inject(Router);
  private productoCandyService = inject(ProductoCandyService);
  private fb = inject(FormBuilder)
  private snackBar = inject(SnackBarService);
  private route = inject(ActivatedRoute);
  private logService = inject(LogService);

  protected categorias = Object.values(CategoriaProductoCandyEnum);
  protected isLoadingPage = signal(false);
  protected isLoadingCreate = signal(false);
  protected isError = signal(false);
  protected isNewProduct = signal(true);
  protected urlPrevia = signal<string|null>(null)
  protected productoAModificar = signal<ProductoCandyModel|null>(null);
  protected formCreacion = this.fb.group({

    nombre: ["",Validators.required],
    descripcion: ["", Validators.required],
    categoria: [null as null|CategoriaProductoCandyEnum, Validators.required],
    precio: [null as null|number,[Validators.required, Validators.min(1)]],
    puntos: [null as null|number,[Validators.required, numeroEntero, Validators.min(1)]],
    file: [null as null|File, Validators.required],
    activo: [true]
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
      puntos: 50,
      activo:true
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
      file: this.formControls.file.value!,
      activo: this.formControls.activo.value!
    }

    this.isLoadingCreate.set(true);
    await this.productoCandyService.crear(productoACrear)
    await this.logService.crearMiLog(AccionLogEnum.CREAR_PRODUCTO, `Producto: ${productoACrear.nombre} · $ ${productoACrear.precio} · ${productoACrear.puntos} pts`);
    this.isLoadingCreate.set(false);
    this.snackBar.exito("Producto creado con éxito");
    this.salir();
  }

  protected async clickModificarProducto():Promise<void>{

    if(this.formCreacion.invalid){
      this.formCreacion.markAllAsTouched();
      return;
    }

    const camposAEditar: ProductoCandyUpdate = {
      nombre: this.formControls.nombre.value!,
      descripcion: this.formControls.descripcion.value!,
      categoria: this.formControls.categoria.value!,
      precio: this.formControls.precio.value!,
      puntos: this.formControls.puntos.value!,
      activo: this.formControls.activo.value!
    }


    this.isLoadingCreate.set(true);
    await this.productoCandyService.update(camposAEditar, this.productoAModificar()!.id, this.formControls.file.value, this.productoAModificar()!.url_img);
    await this.logService.crearMiLog(AccionLogEnum.MODIFICAR_PRODUCTO, `Producto: ${camposAEditar.nombre} · $ ${camposAEditar.precio} · ${camposAEditar.puntos} pts`);
    this.isLoadingCreate.set(false);
    this.snackBar.exito("Producto modificado con éxito");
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

  private getId():string|null{
    return this.route.snapshot.paramMap.get("id");
  }

  protected accesoRapido(){
    const valorAleatorio = Math.random().toString().slice(2,8);

    this.formControls.nombre.setValue(valorAleatorio);
    this.formControls.descripcion.setValue("DESCRIPCION GENERADA AUTOMATICAMENTE");
    this.formControls.activo.setValue(true);
    this.formControls.categoria.setValue(CategoriaProductoCandyEnum.SNACKS);
    this.formControls.precio.setValue(20000);
    this.formControls.puntos.setValue(40000);
  }

  async ngOnInit(){

    const id = this.getId();

    if(!id){
      return ;
    }

    if(!esFormatoUUIDCorrecto(id)){
      this.isError.set(true);
      this.salir();
      return ;
    }
    this.isLoadingPage.set(true);
    const producto = await this.productoCandyService.getPorID(id);

    if(!producto){
      this.isError.set(true);
      this.salir();
      return ;
    }

    this.formControls.nombre.setValue(producto.nombre);
    this.formControls.descripcion.setValue(producto.descripcion);
    this.formControls.categoria.setValue(producto.categoria);
    this.formControls.precio.setValue(producto.precio);
    this.formControls.puntos.setValue(producto.puntos);
    this.formControls.activo.setValue(producto.activo);
    this.urlPrevia.set(producto.url_img);
    this.productoAModificar.set(producto);
    this.formControls.file.setValidators(null);
    this.formControls.file.updateValueAndValidity();
    this.isNewProduct.set(false);
    this.isLoadingPage.set(false);
  }

}
