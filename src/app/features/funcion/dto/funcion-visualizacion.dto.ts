import { FuncionModel } from "../funcion.model";
import { PeliculaModel } from "../../pelicula/pelicula/pelicula.model";

export interface FuncionVisualizacion extends Omit<FuncionModel, "id_sala"|"id_pelicula">{
    numero:number,
    pelicula:PeliculaModel,
}
