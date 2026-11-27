import { CompraModel } from "../compra.model";
import { ClienteModel } from "../../cliente/cliente.model";

export interface CompraConCliente extends Omit<CompraModel, "id">{

    cliente: ClienteModel

}
