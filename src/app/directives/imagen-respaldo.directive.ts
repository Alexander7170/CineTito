import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'img[appImagenRespaldo]',
  host: { '(error)': 'usarRespaldo()' },
})
export class ImagenRespaldoDirective {

  private readonly respaldo = 'imagen-respaldo.svg';
  private img = inject<ElementRef<HTMLImageElement>>(ElementRef);

  // Si el respaldo tambien falla, no se vuelve a asignar para no quedar en un bucle de errores
  protected usarRespaldo(){
    if(!this.img.nativeElement.src.endsWith(this.respaldo)){
      this.img.nativeElement.src = this.respaldo;
    }
  }
}
