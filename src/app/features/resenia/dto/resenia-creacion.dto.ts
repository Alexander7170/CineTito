import { ReseniaTabla } from "../resenia.tabla";

export interface ReseniaCreacion extends Omit<ReseniaTabla, "created_at">{}
