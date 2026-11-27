import { PeliculaFormatoModel } from "../pelicula-formato.model";

// Lo que trae formatosSQL dentro de cada pelicula
export interface PeliculaFormatoVisualizacion extends Omit<PeliculaFormatoModel, "id_pelicula">{

}
