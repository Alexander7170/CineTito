import { Service } from "@angular/core";

@Service()
export class ReservaButacaStorage{
    
    private readonly key = "numero_reserva";

    guardarNumeroReserva(numero: string){
        sessionStorage.setItem(this.key,numero);
    }

    getNumeroReserva():string|null{
        return sessionStorage.getItem(this.key);
    }

    limpiarReserva(){
        sessionStorage.removeItem(this.key);
    }
}


