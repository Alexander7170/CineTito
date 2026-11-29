import { FuncionButacaModel } from "../funcion-butaca.model";
import { ButacaModel } from "../../butaca/butaca.model";
import { TipoFormatoEnum } from "../../formato/tipo-formato.enum";
import { FormatoModel } from "../../formato/formato.model";
import { PeliculaModel } from "../../pelicula/pelicula/pelicula.model";

// El precio y los puntos se traen a traves de funciones -> formatos.
// La pelicula, el tipo de formato y la fecha de estreno son para saber si corresponde precio de preventa
export interface FuncionButacaConPrecio extends FuncionButacaModel {
    butaca: ButacaModel
    funcion: {
        id_pelicula: string
        tipo_formato: TipoFormatoEnum
        formato: Pick<FormatoModel, "precio"|"puntos">
        pelicula: Pick<PeliculaModel, "fecha_estreno">
    }
}
