import { RolUsuarioEnum } from '../../features/gestion-usuarios/usuario/rol-usuario.enum';

// El ANONIMO comparte el home con el CLIENTE. El dueño todavia no esta configurado.
export function getRutaHome(rol: RolUsuarioEnum): string {
    switch (rol) {
        case RolUsuarioEnum.ADMINISTRADOR:
            return "/administrador/home";
        case RolUsuarioEnum.EMPLEADO:
            return "/empleado/home";
        case RolUsuarioEnum.GESTOR:
            return "/gestor/usuarios"
        default:
            return "/cliente/home";
    }
}
