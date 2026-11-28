import { CategoriaProductoCandyEnum } from "./categoria-producto-candy.enum";

export interface ProductoCandyTabla {

    id:string
    nombre:string
    descripcion:string
    categoria:CategoriaProductoCandyEnum
    precio:number
    puntos:number
    url_img:string
    activo:boolean
}
