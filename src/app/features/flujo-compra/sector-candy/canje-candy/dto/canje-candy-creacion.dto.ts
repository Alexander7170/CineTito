import { CanjeCandyTabla } from "../canje-candy.tabla";

export interface canjeCandyCreacion extends Omit<CanjeCandyTabla, "id_compra">{
    id_compra?:string
}
