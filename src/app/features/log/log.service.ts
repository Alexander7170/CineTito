import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { LogCreacion } from './dto/log-creacion.dto';
import { LogVisualizacion } from './dto/log-visualizacion.dto';
import { AuthService } from '../../core/supabase/auth.service';
import { IdNoExiste } from '../../core/errores-propios/id-no-existe.error';
import { AccionLogEnum } from './accion-log.enum';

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

        const idUsuario = await this.authService.getIdUserLogueado();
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
