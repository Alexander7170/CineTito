import { RolUsuarioEnum } from "./rol-usuario.enum";

export interface UsuarioTabla {
    id:string
    nombre: string
    apellido:string
    mail:string
    rol: RolUsuarioEnum
}
