import { Service } from "@angular/core";
import { StorageCarritoDTO } from "./storage-carrito.dto";
@Service()
export class StorageCarrito{
    private readonly key = "carrito"


    guardarCarrito(carrito: StorageCarritoDTO[]){

        sessionStorage.setItem(this.key, JSON.stringify(carrito));
    }

    getCarrito():StorageCarritoDTO[]{
        return JSON.parse(sessionStorage.getItem(this.key) ?? "[]");
    }

    limpiarCarrito(){
        sessionStorage.removeItem(this.key);
    }
}


