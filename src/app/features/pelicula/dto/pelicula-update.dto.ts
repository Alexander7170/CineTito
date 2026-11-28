import { PeliculaTabla } from "../pelicula.tabla";

// Campos que se pueden modificar de una pelicula ya creada (los generos van aparte, en su propia tabla).
// Duracion, formatos, idiomas y fecha de estreno no: las funciones dependen de ellos
export interface PeliculaUpdate extends Pick<PeliculaTabla, "nombre"|"sinopsis"|"clasificacion">{
    url_img?: string
}
