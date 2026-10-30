import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { LogCreacion, LogVisualizacion } from '../models/log.model';
import { AuthService } from './supabase/auth.service';
import { IdNoExiste } from '../erroresPropios/IdNoExiste';
import { AccionLogEnum } from '../enums/accion-log.enum';

@Service()
export class LogService {

    private readonly tableName = "logs"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly authService = inject(AuthService);

    public async crear(logCreacion: LogCreacion):Promise<void>{

        const {error} = await this.table.insert(logCreacion);

        if(error){
            throw new Error(error.message);
        }
    }

    public async crearMiLog(accion:AccionLogEnum, detalles:string){

        const idUsuario = await this.authService.getIdUsuarioActual();
        if(!idUsuario){
            throw new IdNoExiste();
        }
        
        await this.crear({id_usuario:idUsuario, accion, detalles})
    }

    public async getLogs():Promise<LogVisualizacion[]>{

        const {data,error} = await this.table.select("*, ...usuarios(nombre, apellido)").order("created_at", {ascending: false})
        .overrideTypes<LogVisualizacion[], {merge: false}>();
        if(error){
            throw new Error(error.message);
        }
        return data

    }

}
