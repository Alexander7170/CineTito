import { CuponesDeClientesModel } from "../cupones-de-clientes.model";
import { CuponModel } from "../../cupon/cupon.model";

export interface CuponesDeClientesVisualizacion extends CuponesDeClientesModel {
    cupon: Pick<CuponModel, "descuento">
}
