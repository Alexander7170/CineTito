import { EstadoPropuestaEnum } from "./estado-propuesta.enum";

export interface PropuestaPeliculaTabla {
    id: string
    id_cliente: string
    titulo: string
    descripcion: string
    motivo: string
    estado: EstadoPropuestaEnum
    created_at: string
}
