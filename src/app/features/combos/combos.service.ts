import { inject, Service } from "@angular/core";
import { SupabaseService } from "../../core/supabase/supabase.service";
import { CombosTable } from "./combos.table";
import { CombosModel } from "./combos.model";
import { IdNoExiste } from "../../core/errores-propios/id-no-existe.error";

@Service()
export class CombosService {

    private readonly tableName = "combos"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async editarPrecioCombo(idCombo:string, precioNuevo:number){


        const {error} = await this.table.update({precio:precioNuevo}).eq("id",idCombo);

        if(error) throw new Error(error.message);

    }

    public async getPorId(id:string):Promise<CombosModel>{

        const {data, error} = await this.table.select(`id, nombre, formato, precio,cantidadEntradas:cantidad_entradas,combosProductos:combos_productos(cantidad, producto:productos_candy(*))`)
            .eq("id", id).maybeSingle<CombosModel>();

        if(error) throw new Error(error.message);
        if(!data) throw new IdNoExiste("No existe un combo con ese id");

        return data;
    }

    public async getCombos():Promise<CombosModel[]>{

    const {data, error} = await this.table.select<`id, nombre, formato, precio,cantidadEntradas:cantidad_entradas,combosProductos:combos_productos(cantidad, producto:productos_candy(*))`,CombosModel>(
        `id, nombre, formato, precio,cantidadEntradas:cantidad_entradas,combosProductos:combos_productos(cantidad, producto:productos_candy(*))`);

    if(error) throw new Error(error.message);

    return data;

    }


}