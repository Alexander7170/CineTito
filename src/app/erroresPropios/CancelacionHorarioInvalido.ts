export class CancelacionHorarioInvalidoError extends Error{
    constructor(msj = "se debe cancelar con 2 horas de anticipacion minimamente"){
        super(msj);
    }

}