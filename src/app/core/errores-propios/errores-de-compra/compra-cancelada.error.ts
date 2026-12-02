export class CompraCanceladaError extends Error {
    constructor(){
        super("La compra esta cancelada, no la puedes validar");
    }
}