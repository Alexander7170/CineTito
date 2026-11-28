import { FuncionButacaModel } from "../funcion-butaca.model";
import { ButacaModel } from "../../butaca/butaca.model";
import { EntradaModel } from "../../entrada/entrada.model";

// Si entrada no es null, la butaca ya esta comprada
export interface FuncionButacaVisualizacion extends Omit<FuncionButacaModel, "id_butaca">{
    butaca: ButacaModel
    entrada: Pick<EntradaModel, "id_compra"> | null
}
