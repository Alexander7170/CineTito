export class CompraFueraDeHorarioPermitidoError extends Error{
    constructor(){
        super("No se puede validar la compra porque la funcion de dicha compra ya paso")
    }
}