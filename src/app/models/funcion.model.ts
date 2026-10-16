import { IdiomaEnum } from "../enums/idioma.enum"
import { TipoFormatoEnum } from "../enums/tipo-formato.enum"

export interface FuncionModel {

    id: string
    id_sala:string
    id_pelicula:string
    formato:TipoFormatoEnum
    idioma:IdiomaEnum
    fecha_inicio: string

}


export interface FuncionCreacionDTO extends Omit<FuncionModel,"id">{
    
}