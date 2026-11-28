import { PeliculaFormatoTabla } from "../pelicula-formato.tabla";

export interface PeliculaFormatoCreacion extends Omit<PeliculaFormatoTabla, "id_pelicula"|"precio_preventa">{

    id_pelicula?:string,
    precio_preventa?: number
}
