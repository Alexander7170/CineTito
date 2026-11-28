import { EntradaModel } from "../entrada.model";
import { ButacaModel } from "../../butaca/butaca.model";
import { FuncionVisualizacion } from "../../funcion/dto/funcion-visualizacion.dto";

// La butaca y la funcion se traen a traves de funcion_butacas (entradas no tiene FK directa a esas tablas)
export interface EntradaVisualizacion extends EntradaModel {
    funcion_butaca: {
        butaca: ButacaModel
        funcion: FuncionVisualizacion
    }
}
