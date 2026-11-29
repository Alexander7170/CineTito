import { TipoFormatoEnum } from "../../formato/tipo-formato.enum";

export interface PeliculaFormatoTabla{
    id_pelicula: string,
    // null = ese formato no tiene preventa
    precio_preventa: number|null,
    tipo_formato: TipoFormatoEnum
}
