import { TipoButacaEnum } from "../enums/tipo-butaca.enum"

export interface ButacaModel {
    id: string
    letra_fila:string
    numero_columna: number
    tipo_butaca: TipoButacaEnum
    
}
