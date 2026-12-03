export class PropuestaPendienteError extends Error{
    constructor(msj = "Ya tenés una propuesta en revisión. Cuando se resuelva vas a poder enviar otra"){
        super(msj);
    }

}
