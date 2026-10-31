import { ClasificacionPeliculasEnum } from "../enums/clasificacion-peliculas.enum";
import { GeneroPeliculaEnum } from "../enums/genero-pelicula.enum";
import { IdiomaEnum } from "../enums/idioma.enum";
import { TipoFormatoEnum } from "../enums/tipo-formato.enum";
import { ReseniaModel } from "./resenia.model";

export interface PeliculaModel {
    id: string,
    nombre: string,
    sinopsis: string,
    duracion: number,
    clasificacion: ClasificacionPeliculasEnum
    url_img: string,
    activo: boolean
    fecha_estreno: string,
}

/* Los datos necesarios y en el formato necesario para la creacion de una pelicula */
export interface PeliculaCreacion extends Omit<PeliculaModel, "id"|"url_img">{
    file: File,
    generos: GeneroPeliculaEnum[],
    idiomas: IdiomaEnum[],
    formatos: TipoFormatoEnum[],
    url_img?:string
}

export interface PeliculaVisualizacion extends PeliculaModel{
    genero: GeneroPeliculaEnum[],
    idioma: IdiomaEnum[],
    tipo_formato: TipoFormatoEnum[],
    resenias?: ReseniaModel[],
    promedio?: number
}

export interface PeliculaUpdateActividad extends Pick<PeliculaModel,"activo">{

}

// Campos que se pueden modificar de una pelicula ya creada (los generos van aparte, en su propia tabla).
// Duracion, formatos, idiomas y fecha de estreno no: las funciones dependen de ellos
export interface PeliculaUpdate extends Pick<PeliculaModel, "nombre"|"sinopsis"|"clasificacion">{
    url_img?: string
}

export interface PeliculaFormatoModel{
    id_pelicula: string,
    precio_preventa: number|null,
    tipo_formato: TipoFormatoEnum
}

export interface PeliculaGeneroModel{
    id_pelicula: string,
    genero: GeneroPeliculaEnum
}

export interface PeliculaIdiomasModel{
    id_pelicula: string,
    idioma: IdiomaEnum,
}