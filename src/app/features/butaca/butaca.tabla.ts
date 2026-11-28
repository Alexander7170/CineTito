import { TipoButacaEnum } from "../butaca-tipo/tipo-butaca.enum";

export interface ButacaTabla {
    id: string
    letra_fila:string
    numero_columna: number
    tipo: TipoButacaEnum
}
