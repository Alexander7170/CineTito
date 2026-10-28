import { ColorOjosEnum } from "../../enums/color-ojos.enum"
import { TipoSangreEnum } from "../../enums/tipo_sangre.enum"

export interface ClienteModel {
    id: string
    fecha_nacimiento: string
    color_ojos: ColorOjosEnum
    tipo_sangre: TipoSangreEnum
    dias_vacaciones: number
    credito: number
    puntos:number
}

export interface ClienteModelVisualizacion extends ClienteModel{
    nombre:string,
    apellido:string,
    mail:string
}


// Esta interface representa TODOS LOS DATOS necesarios para la creacion de un cliente

export interface DatosCreacionCliente{
    nombre:string,
    apellido:string,
    mail:string,
    contrasenia:string,
    fecha_nacimiento:string,
    color_ojos:ColorOjosEnum,
    tipo_sangre:TipoSangreEnum,
    dias_vacaciones:number,
}
