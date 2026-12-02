import { TipoCuponesEnum } from "../../../gestion-cupones/cupon/tipo-cupones.enum"
import { canjeCandyCreacion } from "../../sector-candy/canje-candy/dto/canje-candy-creacion.dto"
import { DetalleCompraCandyCreacion } from "../../sector-candy/detalle-compra-candy/dto/detalle-compra-candy-creacion.dto"

export interface CompraCreacionDTO{
    
    idFuncion:string
    id_cliente:string|null
    butacasCompradas: {idButaca:string, montoAbonado:number, puntosAbonados:number}[]
    productosCandy:DetalleCompraCandyCreacion[]
    productosCandyCanjeados:canjeCandyCreacion[]
    cuponUsado:TipoCuponesEnum|null
    descuentoAplicado:number
    creditoUsado:number
    combosUsados?:string[]
}
