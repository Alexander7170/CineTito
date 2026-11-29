import { PeliculaTabla } from "../pelicula.tabla";
import { GeneroPeliculaEnum } from "../../pelicula-genero/genero-pelicula.enum";
import { IdiomaEnum } from "../../../../shared/enums/idioma.enum";

/* Los datos necesarios y en el formato necesario para la creacion de una pelicula */
export interface PeliculaCreacion extends Omit<PeliculaTabla, "id"|"url_img">{
    file: File,
    generos: GeneroPeliculaEnum[],
    idiomas: IdiomaEnum[],
    url_img?:string
}
