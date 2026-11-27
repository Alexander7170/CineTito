import { ColorOjosEnum } from "../color-ojos.enum";
import { TipoSangreEnum } from "../tipo_sangre.enum";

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
