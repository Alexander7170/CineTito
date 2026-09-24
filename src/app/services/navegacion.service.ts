import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { RolUsuarioEnum } from '../enums/rol-usuario.enum';
import { UsuarioModel } from '../models/usuario.model';
import { UsuarioService } from './usuario.service';
@Service()
export class NavegacionService {
    private router = inject(Router);
    private usuarioService = inject(UsuarioService);

    public navegarA(path: string){
        this.router.navigateByUrl(path);
    }
    private navegarAHome(rolUsuario: RolUsuarioEnum){
        switch (rolUsuario) {
            case RolUsuarioEnum.ANONIMO:
                this.navegarA("anonimo/home")
                break;

            case RolUsuarioEnum.ADMINISTRADOR:
                this.navegarA("admin/home")
                break;

            case RolUsuarioEnum.CLIENTE:
                this.navegarA("cliente/home")
                break;

            case RolUsuarioEnum.DUENIO:
                this.navegarA("duenio/home")
                break;

            case RolUsuarioEnum.EMPLEADO:
                this.navegarA("empleado/home")
                break;

            default:
                console.log("ese no es un rol usuario: " + rolUsuario);
                break;
        }
    }
    public async navegarAHomePorId(id: string | null): Promise<void>{
        if(id === null){
            this.navegarAHome(RolUsuarioEnum.ANONIMO);
        }
        else{
            const usuario:UsuarioModel = await this.usuarioService.getUsuarioPorId(id);
            this.navegarAHome(usuario.rol);
        }
    }
}
