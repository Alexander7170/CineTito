import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { EstadiaCompraService } from '../../services/estadia-compra.service';
import { eliminarIdEstadia, getIdEstadia, guardarIdEstadia } from '../../utils/sessionStorageButacas';

@Component({
  imports: [RouterOutlet],
  selector: 'app-compra',
  styleUrl: './compra.scss',
  templateUrl: './compra.html',
})
export class Compra {

  private route = inject(ActivatedRoute);
  private estadiaCompraService = inject(EstadiaCompraService);
  protected pasoActual = signal(1);
  // Los pasos se muestran recien cuando la estadia esta guardada
  protected hayEstadia = signal(false);

  // Cada ruta hija dice en su data que paso es (ver compra.routes.ts)
  protected actualizarPaso(){
    this.pasoActual.set(this.route.firstChild?.snapshot.data['paso']);
  }

  async ngOnInit(){
    // Si recargo la pagina ya tiene el id guardado y sigue con la misma estadia
    if(!getIdEstadia()){
      const estadia = await this.estadiaCompraService.crear();
      guardarIdEstadia(estadia.id);
    }
    this.hayEstadia.set(true);
  }

  // Solo se ejecuta cuando sale de la compra, al recargar la pagina no pasa por aca
  async ngOnDestroy(){
    const idEstadia = getIdEstadia();
    if(idEstadia){
      eliminarIdEstadia();
      await this.estadiaCompraService.eliminar(idEstadia);
    }
  }
}
