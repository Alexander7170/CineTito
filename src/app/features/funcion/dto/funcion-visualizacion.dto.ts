import { FuncionModel } from "../funcion.model";
import { PeliculaVisualizacion } from "../../pelicula/dto/pelicula-visualizacion.dto";

export interface FuncionVisualizacion extends Omit<FuncionModel, "id_sala"|"id_pelicula">{
    numero:number,
    pelicula:PeliculaVisualizacion,
}
