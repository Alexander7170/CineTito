import { inject, Service } from "@angular/core";
import { SupabaseService } from "../../core/supabase/supabase.service";
import { RolesGeneradasPorGestorTable } from "./roles-generadas-por-gestor.table";
import { ErroresCodigosEnum } from "../../core/errores-propios/errores-codigos.enum";
import { RolNombreRepetidoError } from "../../core/errores-propios/rol-nombre-repetido.error";
@Service()
export class RolesGeneradasPorGestorService{

    private readonly tableName = "roles_generadas_por_gestor"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async crearNombreRol(nombreRol:string):Promise<RolesGeneradasPorGestorTable>{

        const {data,error} = await this.table.insert({nombre:nombreRol}).select<"*",RolesGeneradasPorGestorTable>().single();

        if(error){
            if(error.code === ErroresCodigosEnum.ROL_NOMBRE_REPETIDO) throw new RolNombreRepetidoError();
            throw new Error(error.message);
        }
        return data
    }

}
