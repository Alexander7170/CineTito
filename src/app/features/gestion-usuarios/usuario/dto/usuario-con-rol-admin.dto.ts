import { UsuarioTabla } from "../usuario.tabla";
import { ZonasEnum } from "../../../roles-usuarios/zonas.enum";

export interface UsuarioConRolAdminDTO extends UsuarioTabla {
    rol_admin: {
        id: string
        nombre: string
        roles_con_zonas: { zona: ZonasEnum }[]
    } | null
}
