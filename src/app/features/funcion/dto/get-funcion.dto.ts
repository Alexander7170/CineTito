import { TipoFormatoEnum } from "../../formato/tipo-formato.enum"
import { IdiomaEnum } from "../../../shared/enums/idioma.enum"

export interface getFuncionDTO{
    id: string
    numero_sala:number
    duracion:number
    formato:TipoFormatoEnum
    idioma:IdiomaEnum
    fecha_inicio: string
    precio_base:number
    puntos_canje:number
    fecha_estreno:string
    id_pelicula:string
    titulo:string
    pelicula_formatos:{tipo_formato:TipoFormatoEnum, precio_preventa:number|null}[]
}