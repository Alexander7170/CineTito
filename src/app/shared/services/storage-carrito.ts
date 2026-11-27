import { ProductoCarritoModel } from "../../features/producto-candy/dto/producto-carrito.dto";

const key = "carrito"

export function guardarCarrito(carrito: ProductoCarritoModel[]){

    sessionStorage.setItem(key, JSON.stringify(carrito));
}

export function getCarrito():ProductoCarritoModel[]{
    return JSON.parse(sessionStorage.getItem(key) ?? "[]");
}

export function limpiarCarrito(){
    sessionStorage.removeItem(key);
}
