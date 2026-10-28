export class IdNoExiste extends Error{
    constructor(msj = "El id No existe"){
        super(msj);
    }

}