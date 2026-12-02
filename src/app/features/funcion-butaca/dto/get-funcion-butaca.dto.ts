import { FuncionButacaTabla } from "../funcion-butaca.tabla"
import { ButacaTabla } from "../../butacas/butaca/butaca.tabla"
import { EntradaTabla } from "../../flujo-compra/entrada/entrada.tabla"

export interface GetFuncionButacaDTO extends FuncionButacaTabla, Omit<ButacaTabla, "id">{
    entrada: Pick<EntradaTabla, "id_compra"> | null
}
