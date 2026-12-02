import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { DetalleCompraCombosCreacion } from './dto/detalle-compra-combos-creacion.dto';

@Service()
export class DetalleCompraCombosService {

    private readonly tableName = "detalle_compras_combos";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async crear(combos: DetalleCompraCombosCreacion[], idCompra:string):Promise<void>{

        if(combos.length === 0) return;

        combos.forEach(c=>c.id = idCompra);

        const {error} = await this.table.insert(combos);

        if(error){
            throw new Error(error.message);
        }
    }

}
