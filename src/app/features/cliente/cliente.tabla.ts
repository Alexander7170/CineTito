import { ColorOjosEnum } from "./color-ojos.enum";
import { TipoSangreEnum } from "./tipo_sangre.enum";

export interface ClienteTabla {
    id: string
    fecha_nacimiento: string
    color_ojos: ColorOjosEnum
    tipo_sangre: TipoSangreEnum
    dias_vacaciones: number
    credito: number
    puntos:number
}
