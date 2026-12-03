import { ZonasEnum } from "./zonas.enum"

export interface RolConZonasModel{
    id:string
    nombre:string
    zonasQueCubre:ZonasEnum[]
}