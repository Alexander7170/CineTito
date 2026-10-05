import { Component, output } from '@angular/core';
import { UsuarioLoginModel } from '../../../../models/usuario-login.model';
@Component({
  imports: [],
  selector: 'app-accesos-rapidos',
  styleUrl: './accesos-rapidos.scss',
  templateUrl: './accesos-rapidos.html',
})
export class AccesosRapidos {
  accesoRapido = output<UsuarioLoginModel>();
  
  public accederComoAdmin() {
    this.accesoRapido.emit({ mail: 'administrador@cinetito.com', contrasenia: 'Cine123!' });
  }
  public accederComoEmpleado() {
    this.accesoRapido.emit({ mail: 'empleado@cinetito.com', contrasenia: 'Cine123!' });
  }
  public accederComoCliente() {
    this.accesoRapido.emit({ mail: 'cliente@cinetito.com', contrasenia: 'Cine123!' });
  }
}
