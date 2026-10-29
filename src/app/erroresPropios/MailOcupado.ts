export class MailOcupado extends Error{
    constructor(msj = "El mail esta ocupado"){
        super(msj);
    }

}