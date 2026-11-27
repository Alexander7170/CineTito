import { TipoFormatoEnum } from "./tipo-formato.enum";

export interface FormatoTabla {
    tipo: TipoFormatoEnum,
    precio: number,
    puntos: number,
}
