import { TipoButacaEnum } from "../enums/tipo-butaca.enum";

export interface TipoButacaModel {

    tipo: TipoButacaEnum
    precio_extra:number

}

export interface TipoButacaUpdatePrecio extends Omit<TipoButacaModel,"tipo">{}
