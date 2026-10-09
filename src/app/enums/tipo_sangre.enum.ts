export enum TipoSangreEnum {
    A_POSITIVO = "A_POSITIVO",
    A_NEGATIVO = "A_NEGATIVO",
    B_POSITIVO = "B_POSITIVO",
    B_NEGATIVO = "B_NEGATIVO",
    AB_POSITIVO = "AB_POSITIVO",
    AB_NEGATIVO = "AB_NEGATIVO",
    O_POSITIVO = "O_POSITIVO",
    O_NEGATIVO = "O_NEGATIVO"
}

export const tiposSangreTexto: Record<TipoSangreEnum,string> =
    {
        A_POSITIVO: "A+",
        A_NEGATIVO: "A-",
        B_POSITIVO: "B+",
        B_NEGATIVO: "B-",
        AB_POSITIVO: "AB+",
        AB_NEGATIVO: "AB-",
        O_POSITIVO: "O+",
        O_NEGATIVO: "O-"
    }