import { EntradaTabla } from "../entrada.tabla";

export interface EntradaCreacion extends Omit<EntradaTabla, "id_compra">  {
    id_compra?:string
}
