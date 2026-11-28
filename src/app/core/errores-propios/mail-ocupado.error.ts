export class MailOcupadoError extends Error{
    constructor(){
        super("Mail esta ocupado, repetido");
    }

}