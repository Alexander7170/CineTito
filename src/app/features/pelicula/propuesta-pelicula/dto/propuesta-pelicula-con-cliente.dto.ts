import { PropuestaPeliculaTabla } from "../propuesta-pelicula.tabla";

export interface PropuestaPeliculaConClienteDTO extends PropuestaPeliculaTabla {
    cliente: {
        nombre: string
        apellido: string
        mail: string
    }
}
