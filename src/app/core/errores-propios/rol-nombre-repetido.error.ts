export class RolNombreRepetidoError extends Error{
    constructor(msj = "Ya existe un rol con ese nombre"){
        super(msj);
    }

}
