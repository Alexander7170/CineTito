import { TipoFormatoEnum } from "../../formato/tipo-formato.enum";

export interface PeliculaFormatoTabla{
    id_pelicula: string,
    precio_preventa: number|null,
    tipo_formato: TipoFormatoEnum
}
