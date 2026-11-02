import { ButacaModel } from "./butaca.model"
import { EntradaModel } from "./entrada.model"
import { FormatoModel } from "./formato.model"
import { PeliculaModel } from "./pelicula.model"
import { TipoFormatoEnum } from "../enums/tipo-formato.enum"

export interface FuncionButacaModel {
    id_butaca:string
    id_funcion:string
    id_estadia_compra: null|string
}

// Si entrada no es null, la butaca ya esta comprada
export interface FuncionButacaVisualizacion extends Omit<FuncionButacaModel, "id_butaca">{
    butaca: ButacaModel
    entrada: Pick<EntradaModel, "id_compra"> | null
}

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
