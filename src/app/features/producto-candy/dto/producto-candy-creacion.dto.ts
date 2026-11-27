import { ProductoCandyTabla } from "../producto-candy.tabla";

export interface ProductoCandyCreacion extends Omit<ProductoCandyTabla, "id"|"url_img">{
    file:File
    url_img?:string
}
