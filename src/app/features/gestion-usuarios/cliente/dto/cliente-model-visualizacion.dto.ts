import { ClienteModel } from "../cliente.model";

export interface ClienteModelVisualizacion extends ClienteModel{
    nombre:string,
    apellido:string,
    mail:string
}
