import { RolesConZonaTable } from "../roles-con-zonas.table";
import { RolesGeneradasPorGestorTable } from "../roles-generadas-por-gestor.table";

export interface RolesConZonaConRolDTO extends RolesConZonaTable {
    rol: RolesGeneradasPorGestorTable
}
