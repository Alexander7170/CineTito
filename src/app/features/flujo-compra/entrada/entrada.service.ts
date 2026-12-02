import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { EntradaTabla } from './entrada.tabla';
import { CrearEntradasDTO } from './dto/crear-entradas-dto';
@Service()
export class EntradaService {

    private readonly tableName = "entradas"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async crearEntradas(crearEntradasDTO:CrearEntradasDTO):Promise<void>{

        const entradasTabla:EntradaTabla[] = crearEntradasDTO.butacasCompradas.map(butaca=>({
            id_butaca:butaca.idButaca,
            id_compra:crearEntradasDTO.idCompra,
            id_funcion:crearEntradasDTO.idFuncion,
            monto_abonado:butaca.montoAbonado,
            puntos_abonados:butaca.puntosAbonados
        }))

        const {error} = await this.table.insert(entradasTabla);

        if(error){
            throw new Error(error.message);
        }
    }
}
