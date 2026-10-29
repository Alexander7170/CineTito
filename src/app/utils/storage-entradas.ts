const key = "entradas"

export function guardarEntradas(entradas: {efectivo: number, canje: number}){

    sessionStorage.setItem(key, JSON.stringify(entradas));
}

export function getEntradas():{efectivo: number, canje: number}{
    return JSON.parse(sessionStorage.getItem(key) ?? '{"efectivo":0,"canje":0}');
}

export function limpiarEntradas(){
    sessionStorage.removeItem(key);
}
