import { TipoCuponesEnum } from "../enums/tipo-cupones.enum"
import { CuponModel } from "./cupon.model"

export interface CuponesDeClientesModel {

    id_cliente: string
    tipo_cupon: TipoCuponesEnum
    cantidad:number

}

export interface CuponesDeClientesVisualizacion extends CuponesDeClientesModel {
    cupon: Pick<CuponModel, "descuento">
}

export interface CuponesPrimeraCompraCreacion extends Pick<CuponesDeClientesModel, "id_cliente">{

}
