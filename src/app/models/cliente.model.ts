import { TipoSangreEnum } from "../enums/tipo_sangre.enum"

export interface ClienteModel {
    id_usuario: string
    fecha_nacimiento: Date
    color_ojos: number,
    tipo_sangre: TipoSangreEnum,
    dias_vacaciones: number,
    credito: number,
    puntos:number
}
