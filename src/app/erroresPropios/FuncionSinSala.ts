export class FuncionSinSalaError extends Error{
    constructor(msj = "No hay sala disponible para funcion"){
        super(msj);
    }

}