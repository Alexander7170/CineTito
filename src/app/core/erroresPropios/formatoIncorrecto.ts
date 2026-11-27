export class FormatoIncorrectoError extends Error{
    constructor(msj = "El formato es invalido"){
        super(msj);
    }

}