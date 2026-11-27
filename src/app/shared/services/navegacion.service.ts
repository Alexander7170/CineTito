import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { RolUsuarioEnum } from '../../features/usuario/rol-usuario.enum';
@Service()
export class NavegacionService {

private router = inject(Router);

/* Dependiendo el rol, navega a tal home, si no hay usuario, se identificara como ANONIMO.
    El ANONIMO comparte el home con el CLIENTE.
    El dueño tovadia no esta configurado.
*/
public navegarAHome(rolUsuario: RolUsuarioEnum):void{
    console.log(rolUsuario)
    switch (rolUsuario) {
        case RolUsuarioEnum.ADMINISTRADOR:
            this.router.navigateByUrl("administrador/home")
            break;

        case RolUsuarioEnum.CLIENTE:
        case RolUsuarioEnum.ANONIMO:
            this.router.navigateByUrl("cliente/home")
            break;
        case RolUsuarioEnum.EMPLEADO:
            this.router.navigateByUrl("empleado/home")
            break;
        default:
            console.log(`No esta configurado una navegacion a ese rol de usuario : ${rolUsuario}`);
            break;
    }
}

}
