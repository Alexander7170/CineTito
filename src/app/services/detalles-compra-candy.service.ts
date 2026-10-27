import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { DetalleCompraCandyCreacion } from '../models/detalle-compra-candy.model';

@Service()
export class DetallesCompraCandyService {

    private readonly tableName = "detalle_compras_candy";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async crear(productos: DetalleCompraCandyCreacion[], idCompra:string):Promise<void>{

        productos.forEach(p=>p.id_compra =idCompra);

        const {error} = await this.table.insert(productos);

        if(error){
            throw new Error(error.message);
        }
    }

}
