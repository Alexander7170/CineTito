import { CategoriaProductoCandyEnum } from "../enums/categoria-producto-candy.enum"

export interface ProductoCandyModel {

    id:string
    nombre:string
    descripcion:string
    categoria:CategoriaProductoCandyEnum
    precio:number
    puntos:number
    url_img:string
    activo:boolean
}

export interface ProductoCandyCreacion extends Omit<ProductoCandyModel, "id"|"url_img">{
    file:File
    url_img?:string
}

export interface ProductoCandyUpdateActividad extends Pick<ProductoCandyModel,"activo">{

}

export interface ProductoCandyUpdate extends Omit<ProductoCandyModel, "id"|"url_img">{

    url_img?:string
}
