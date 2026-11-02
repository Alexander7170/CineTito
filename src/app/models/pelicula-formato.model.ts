import { TipoFormatoEnum } from "../enums/tipo-formato.enum"

export interface PeliculaFormatoModel{
    id_pelicula: string,
    // null = ese formato no tiene preventa
    precio_preventa: number|null,
    tipo_formato: TipoFormatoEnum
}

export interface PeliculaFormatoCreacion extends Omit<PeliculaFormatoModel, "id_pelicula"|"precio_preventa">{

    id_pelicula?:string,
    precio_preventa?: number
}

// Lo que trae formatosSQL dentro de cada pelicula
export interface PeliculaFormatoVisualizacion extends Omit<PeliculaFormatoModel, "id_pelicula">{

}
