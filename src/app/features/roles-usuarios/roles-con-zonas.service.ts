import { inject, Service } from "@angular/core";
import { SupabaseService } from "../../core/supabase/supabase.service";
import { CrearRolDTO } from "./dto/crear-rol-dto";
import { RolesGeneradasPorGestorService } from "./roles-generadas-por-gestor.service";
import { RolesConZonaTable } from "./roles-con-zonas.table";
import { RolConZonasModel } from "./rol-con-zonas.model";
import { RolesConZonaConRolDTO } from "./dto/roles-con-zona-con-rol.dto";

@Service()

export class RolesConZonaService{

    private readonly tableName = "roles_con_zonas"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly rolesGeneradasPorGestorService = inject(RolesGeneradasPorGestorService)

    public async crearUnNuevoRol(crearRolDTO:CrearRolDTO){

        const rolGenerado = await this.rolesGeneradasPorGestorService.crearNombreRol(crearRolDTO.nombreRol);
        const rolConZonas:RolesConZonaTable[] = crearRolDTO.zonas.map(p=>({id_rol:rolGenerado.id, zona:p}))
        const {error} = await this.table.insert(rolConZonas);
        
        if(error) throw new Error(error.message);
    }

    public async getRolesConZonas():Promise<RolConZonasModel[]>{

        const {data, error} = await this.table.select("*, rol:id_rol(id, nombre)")
            .overrideTypes<RolesConZonaConRolDTO[], {merge: false}>();

        if(error) throw new Error(error.message);

        return this.mapearAModel(data);
    }

    private mapearAModel(filas:RolesConZonaConRolDTO[]):RolConZonasModel[]{

        const roles:RolConZonasModel[] = [];

        for(const fila of filas){
            const rol = roles.find(r => r.id === fila.rol.id);
            if(rol){
                rol.zonasQueCubre.push(fila.zona);
            }
            else{
                roles.push({id: fila.rol.id, nombre: fila.rol.nombre, zonasQueCubre: [fila.zona]});
            }
        }
        return roles;
    }


}