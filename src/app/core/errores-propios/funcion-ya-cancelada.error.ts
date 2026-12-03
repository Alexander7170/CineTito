export class FuncionYaCanceladaError extends Error{
    constructor(msj = "La función ya estaba cancelada"){
        super(msj);
    }

}
