import { RolUsuarioEnum } from "./../../enums/rol-usuario.enum"
export interface UsuarioModel {
    id:string
    nombre: string
    apellido:string
    mail:string
    rol: RolUsuarioEnum
}
