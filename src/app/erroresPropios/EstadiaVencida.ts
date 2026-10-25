export class EstadiaVencidaError extends Error{
    constructor(msj = "Tu tiempo para elegir butacas se venció"){
        super(msj);
    }

}
