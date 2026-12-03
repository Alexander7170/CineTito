export class FuncionYaTerminoError extends Error{
    constructor(msj = "La función ya terminó, no se puede cancelar"){
        super(msj);
    }

}
