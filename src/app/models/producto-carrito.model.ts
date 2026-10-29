// En el carrito solo se guarda que producto eligio y cuantos. Nombre, precio, etc. se buscan en la base
// cantidad es el total de unidades, cantidadCanje cuantas de esas se pagan con puntos
export interface ProductoCarritoModel {

    idProducto:string
    cantidad:number
    cantidadCanje:number
}
