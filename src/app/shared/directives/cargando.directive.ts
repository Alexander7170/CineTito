import { ComponentRef, Directive, OnChanges, TemplateRef, ViewContainerRef, inject, input } from '@angular/core';
import { Spinner } from '../components/spinner/spinner';

// Uso: <button *appCargando="isLoading(); mensaje: 'Guardando...'; diametro: 48">Guardar</button>
// Mientras sea true, el elemento se reemplaza por el spinner; al volver a false se crea de nuevo el original
@Directive({
  selector: '[appCargando]',
})
export class CargandoDirective implements OnChanges {

  public cargando = input.required<boolean>({ alias: 'appCargando' });
  public mensaje = input('', { alias: 'appCargandoMensaje' });
  public diametro = input(20, { alias: 'appCargandoDiametro' });

  private template = inject(TemplateRef);
  private contenedor = inject(ViewContainerRef);
  private spinner: ComponentRef<Spinner> | null = null;
  private mostrandoOriginal = false;

  // Solo se reemplaza la vista cuando cambia "cargando", asi un cambio de mensaje no recrea el original
  ngOnChanges(){
    if(this.cargando()){
      if(!this.spinner){
        this.contenedor.clear();
        this.spinner = this.contenedor.createComponent(Spinner);
        this.mostrandoOriginal = false;
      }
      this.spinner.setInput('mensaje', this.mensaje());
      this.spinner.setInput('diametro', this.diametro());
    }
    else if(!this.mostrandoOriginal){
      this.contenedor.clear();
      this.spinner = null;
      this.contenedor.createEmbeddedView(this.template);
      this.mostrandoOriginal = true;
    }
  }
}
