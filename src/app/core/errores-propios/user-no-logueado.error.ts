export class UserNoLogueado extends Error{
    constructor(){
        super("No tienes session o se te vencio tu session")
    }
}