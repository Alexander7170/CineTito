import { GeneroPeliculaEnum } from "../pelicula-genero/genero-pelicula.enum";
import { IdiomaEnum } from "../../../shared/enums/idioma.enum";
import { PeliculaFormatoVisualizacion } from "../pelicula-formato/dto/pelicula-formato-visualizacion.dto";
import { ReseniaModel } from "../../resenia/resenia.model";
import { PeliculaTabla } from "./pelicula.tabla";

export interface PeliculaModel extends PeliculaTabla {
    genero: GeneroPeliculaEnum[],
    idioma: IdiomaEnum[],
    peliculaFormato: PeliculaFormatoVisualizacion[],
    resenias?: ReseniaModel[],
    promedio?: number,
}
