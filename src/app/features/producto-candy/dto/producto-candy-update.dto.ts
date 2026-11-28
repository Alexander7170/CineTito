import { ProductoCandyTabla } from "../producto-candy.tabla";

export interface ProductoCandyUpdate extends Omit<ProductoCandyTabla, "id"|"url_img">{

    url_img?:string
}
