import { TipoFormatoEnum } from "../enums/tipo-formato.enum";

export interface FormatoModel {
    tipo: TipoFormatoEnum,
    precio: number,
    puntos: number,
}
