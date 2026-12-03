import { TipoFormatoEnum } from "../formato/tipo-formato.enum";
import { IdiomaEnum } from "../../shared/enums/idioma.enum";

export interface FuncionTabla {

    id: string
    id_sala:string
    id_pelicula:string
    formato:TipoFormatoEnum
    idioma:IdiomaEnum
    fecha_inicio: string
    cancelada: boolean
}
