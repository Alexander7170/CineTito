import { ProductoCarritoModel } from "../models/producto-carrito.model";

const key = "carrito"

export function guardarCarrito(carrito: ProductoCarritoModel[]){

    sessionStorage.setItem(key, JSON.stringify(carrito));
}

export function getCarrito():ProductoCarritoModel[]{
    return JSON.parse(sessionStorage.getItem(key) ?? "[]");
}

export function eliminarCarrito(){
    sessionStorage.removeItem(key);
}
