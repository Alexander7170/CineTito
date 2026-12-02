export class CompraValidadaError extends Error{
    constructor(){
        super("La compra ya esta validada, no se puede validar de nuevo")
    }
}