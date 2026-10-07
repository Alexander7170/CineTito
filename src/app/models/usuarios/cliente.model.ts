import { ColorOjosEnum } from "../../enums/color-ojos.enum"
import { TipoSangreEnum } from "../../enums/tipo_sangre.enum"
import { UsuarioModel } from "./usuario.model"

export interface ClienteModel {
    usuario: UsuarioModel
    fecha_nacimiento: Date
    color_ojos: ColorOjosEnum
    tipo_sangre: TipoSangreEnum
    dias_vacaciones: number
    credito: number
    puntos:number
}
