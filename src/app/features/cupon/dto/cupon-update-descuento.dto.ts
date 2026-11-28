import { CuponTabla } from "../cupon.tabla";

export interface CuponUpdateDescuento extends Omit<CuponTabla, "tipo">{}
