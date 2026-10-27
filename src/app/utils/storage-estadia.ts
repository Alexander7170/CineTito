
const key = "id_estadia_compra"
export function guardarIdEstadia(idEstadia: string){

    sessionStorage.setItem(key,idEstadia);
}

export function getIdEstadia():string|null{
    return sessionStorage.getItem(key);
}

export function eliminarIdEstadia(){
    sessionStorage.removeItem(key);
}