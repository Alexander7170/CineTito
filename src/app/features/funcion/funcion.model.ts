import { IdiomaEnum } from "../../shared/enums/idioma.enum"
import { TipoFormatoEnum } from "../formato/tipo-formato.enum"

export interface FuncionModel {
    id:string
    numeroSala:number
    peliculaId:string
    peliculaDuracion:number
    peliculaTitulo:string
    precioBase:number
    puntosCanje:number
    formato:TipoFormatoEnum
    idioma:IdiomaEnum
    fechaInicio:Date
    
}
