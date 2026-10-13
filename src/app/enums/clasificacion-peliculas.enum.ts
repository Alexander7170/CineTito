export enum ClasificacionPeliculasEnum {
    SIN_RESTRICCION = "SIN_RESTRICCION",
    MAYORES_DE_13 = "MAYORES_DE_13",
    MAYORES_DE_18 = "MAYORES_DE_18"
}

export const clasificacionPeliculaTextos: Record<ClasificacionPeliculasEnum,string> =
{
    SIN_RESTRICCION: "APT",
    MAYORES_DE_13: "+13",
    MAYORES_DE_18: "+18"
}
