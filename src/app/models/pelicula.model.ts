import { ClasificacionPeliculasEnum } from "../enums/clasificacion-peliculas.enum";
import { EstadoPeliculaEnum } from "../enums/estado-pelicula.enum";
import { GeneroPeliculaEnum } from "../enums/genero-pelicula.enum";
import { IdiomaEnum } from "../enums/idioma.enum";
import { TipoFormatoEnum } from "../enums/tipo-formato.enum";

export interface PeliculaModel {
    id: string,
    nombre: string,
    sinopsis: string,
    duracion: number,
    clasificacion: ClasificacionPeliculasEnum
    url_img: string,
    estado_pelicula:EstadoPeliculaEnum
    fecha_estreno: string,
}

/* Los datos necesarios y en el formato necesario para la creacion de una pelicula */
export interface PeliculaCreacion {
    nombre: string,
    sinopsis: string,
    duracion: number,
    clasificacion: ClasificacionPeliculasEnum
    file: File,
    estado_pelicula: EstadoPeliculaEnum,
    fecha_estreno: string,
    generos: GeneroPeliculaEnum[],
    idiomas: IdiomaEnum[],
    formatos: TipoFormatoEnum[]
}

export interface PeliculaVisualizacion extends PeliculaModel{
    genero: GeneroPeliculaEnum[],
    idioma: IdiomaEnum[],
    tipo_formato: TipoFormatoEnum[],
}

export interface PeliculaModificacion {
    id:string
    nombre?: string,
    sinopsis?: string,
    duracion?: number,
    clasificacion?: ClasificacionPeliculasEnum
    file?: File,
    estado_pelicula?: EstadoPeliculaEnum,
    fecha_estreno?: string,
    generos?: GeneroPeliculaEnum[],
    idiomas?: IdiomaEnum[],
    formatos?: TipoFormatoEnum[]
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