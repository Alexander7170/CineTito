import { LogTabla } from "../log.tabla";

export interface LogCreacion extends Omit<LogTabla, "id"|"created_at">{}
