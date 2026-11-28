export class LoginInvalidaError extends Error{
    constructor(){
        super("La data del login es invalida")
    }
}