import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../../core/supabase/supabase.service';
import { canjeCandyCreacion } from './dto/canje-candy-creacion.dto';

@Service()
export class CanjeCandyService {

    private readonly tableName = "canjes_candy"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async crear(comprasCandyPuntos: canjeCandyCreacion[], idCompra:string):Promise<void>{

        comprasCandyPuntos.forEach(producto =>producto.id_compra = idCompra);

        const {error} = await this.table.insert(comprasCandyPuntos);

        if(error){
            throw new Error(error.message);
        }

    }

}
