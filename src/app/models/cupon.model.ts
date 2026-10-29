import { TipoCuponesEnum } from "../enums/tipo-cupones.enum";

export interface CuponModel {

    tipo:TipoCuponesEnum
    descuento:number

}

export interface CuponUpdateDescuento extends Omit<CuponModel, "tipo">{}
