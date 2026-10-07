import { inject, Service } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { TipoFormatoEnum } from '../../enums/tipo-formato.enum';
import { PeliculaFormatoModel } from '../../models/pelicula.model';

@Service()
export class PeliculaFormatoService {

    private readonly nombreTablaPeliculaFormato = "pelicula_formatos";
    private readonly tablaPeliculaFormato = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaFormato);

    public async insert(idPelicula:string, formatos:TipoFormatoEnum[]):Promise<void>{
        
        if(!idPelicula || !formatos){
            console.error(`parametros incorrectos`)
        }

        const datosInserciones:PeliculaFormatoModel[] = formatos.map((item) =>(
            {
                id_pelicula: idPelicula,
                tipo_formato: item,
                precio_preventa: null
            }
        ))
        const {data, error} = await this.tablaPeliculaFormato.insert(datosInserciones);
        if(error){
            console.error(error.message);
            return;
        }
    }
}
