import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';

@Service()
export class SuscripcionPeliculaService {

    private readonly tableName = "suscripcion_peliculas";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async suscribirse(idPelicula: string, idCliente: string): Promise<void> {

        const {error} = await this.table.insert({id_pelicula: idPelicula, id_cliente: idCliente});

        if(error) throw new Error(error.message);
    }

    public async desuscribirse(idPelicula: string, idCliente: string): Promise<void> {

        const {error} = await this.table.delete().eq("id_pelicula", idPelicula).eq("id_cliente", idCliente);

        if(error) throw new Error(error.message);
    }

    public async getIdsPeliculasSuscriptas(idCliente: string): Promise<string[]> {

        const {data, error} = await this.table.select("id_pelicula").eq("id_cliente", idCliente);

        if(error) throw new Error(error.message);

        return data.map(suscripcion => suscripcion.id_pelicula);
    }

}
