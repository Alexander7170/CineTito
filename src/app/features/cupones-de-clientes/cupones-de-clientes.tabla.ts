import { TipoCuponesEnum } from "../cupon/tipo-cupones.enum";

export interface CuponesDeClientesTabla {

    id_cliente: string
    tipo_cupon: TipoCuponesEnum
    cantidad:number

}
