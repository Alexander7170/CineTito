import { inject, Service } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { TipoFormatoEnum } from '../../enums/tipo-formato.enum';
import { PeliculaFormatoModel } from '../../models/pelicula.model';

@Service()
export class PeliculaFormatoService {

    private readonly tablaPeliculaFormato = inject(SupabaseService).tablaPeliculaFormato;

    public async insert(idPelicula:string, formatos:TipoFormatoEnum[]):Promise<void>{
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
        }
        if(!data){
            console.error("No se hizo ninguna insercion")
        }

    }
}
