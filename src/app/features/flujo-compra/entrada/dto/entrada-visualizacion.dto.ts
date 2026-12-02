import { EntradaModel } from "../entrada.model";
import { ButacaModel } from "../../../butacas/butaca/butaca.model";
import { FuncionTabla } from "../../../funcion/funcion.tabla";
import { PeliculaTabla } from "../../../pelicula/pelicula/pelicula.tabla";

// La butaca y la funcion se traen a traves de funcion_butacas (entradas no tiene FK directa a esas tablas)
export interface EntradaVisualizacion extends EntradaModel {
    funcion_butaca: {
        butaca: ButacaModel
        funcion: FuncionTabla & {numero:number, pelicula:PeliculaTabla}
    }
}
