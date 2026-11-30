import { ClasificacionPeliculasEnum } from "./clasificacion-peliculas.enum";

export interface PeliculaTabla {
    id: string,
    nombre: string,
    sinopsis: string,
    duracion: number,
    clasificacion: ClasificacionPeliculasEnum
    url_img: string,
    activo: boolean
    fecha_estreno: string,
    vistas:number
}
