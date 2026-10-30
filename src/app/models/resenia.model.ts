export interface ReseniaModel {

    id_cliente:string
    id_pelicula:string
    calificacion:number
    comentario:string
    created_at:string
}

export interface ReseniaCreacion extends Omit<ReseniaModel, "created_at">{}
