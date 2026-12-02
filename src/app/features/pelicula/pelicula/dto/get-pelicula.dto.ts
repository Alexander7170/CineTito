
import { ClasificacionPeliculasEnum } from "../clasificacion-peliculas.enum";
import { TipoFormatoEnum } from "../../../formato/tipo-formato.enum";
import { GeneroPeliculaEnum } from "../../pelicula-genero/genero-pelicula.enum";
import { IdiomaEnum } from "../../../../shared/enums/idioma.enum";
export interface GetPeliculaDTO{
    id: string,
    nombre: string,
    sinopsis: string,
    duracion: number,
    clasificacion: ClasificacionPeliculasEnum
    url_img: string,
    activo: boolean
    fecha_estreno: string,
    vistas:number

    generos: GeneroPeliculaEnum[],
    idiomas: IdiomaEnum[],

    formatosDisponibles: {formato:TipoFormatoEnum, precio_preventa:number|null}[],
}
