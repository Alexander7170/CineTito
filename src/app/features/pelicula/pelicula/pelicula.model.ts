import { GeneroPeliculaEnum } from "../pelicula-genero/genero-pelicula.enum";
import { IdiomaEnum } from "../../../shared/enums/idioma.enum";
import { ClasificacionPeliculasEnum } from "./clasificacion-peliculas.enum";
import { TipoFormatoEnum } from "../../formato/tipo-formato.enum";

export interface PeliculaModel{
    id: string,
    nombre: string,
    sinopsis: string,
    duracion: number,
    url_img: string,
    activo: boolean
    fecha_estreno: Date,
    vistas:number
    clasificacion: ClasificacionPeliculasEnum
    generos: GeneroPeliculaEnum[],
    idiomas: IdiomaEnum[],
    formatosDisponibles: {formato:TipoFormatoEnum, precio_preventa:number|null}[],
    promedio?: number,
}
