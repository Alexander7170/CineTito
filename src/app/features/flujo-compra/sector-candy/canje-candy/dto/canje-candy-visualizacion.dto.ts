import { CanjeCandyModel } from "../canje-candy.model";
import { ProductoCandyModel } from "../../../../producto-candy/producto-candy.model";

export interface CanjeCandyVisualizacion extends CanjeCandyModel {
    producto: ProductoCandyModel
}
