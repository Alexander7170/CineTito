export class NotificacionesNoDisponiblesError extends Error{
    constructor(msj = "Las notificaciones no están disponibles en este navegador"){
        super(msj);
    }

}
