import { EstadoPropuestaEnum } from "./estado-propuesta.enum";

export interface PropuestaPeliculaModel {
    id: string
    titulo: string
    descripcion: string
    motivo: string
    estado: EstadoPropuestaEnum
    fechaPropuesta: Date
    nombreCliente: string
    apellidoCliente: string
    mailCliente: string
}
