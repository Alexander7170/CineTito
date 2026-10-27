
const key = "carrito"

export function guardarCarrito(carrito: Record<string, number>){

    sessionStorage.setItem(key, JSON.stringify(carrito));
}

export function getCarrito():Record<string, number>{
    return JSON.parse(sessionStorage.getItem(key) ?? "{}");
}

export function eliminarCarrito(){
    sessionStorage.removeItem(key);
}
