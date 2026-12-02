import { PropuestaPeliculaTabla } from "../propuesta-pelicula.tabla";

export interface PropuestaPeliculaCreacionDTO extends Pick<PropuestaPeliculaTabla, "titulo" | "descripcion" | "motivo"> {}
