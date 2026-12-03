import { RolConZonasModel } from "../../roles-usuarios/rol-con-zonas.model";
import { RolUsuarioEnum } from "./rol-usuario.enum";
export interface UsuarioModel{
    id:string
    nombre: string
    apellido:string
    mail:string
    rol: RolUsuarioEnum
    rol_admin:RolConZonasModel|null
}
