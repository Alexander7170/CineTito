import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { TipoFormatoEnum } from '../../formato/tipo-formato.enum';
import { PeliculaFormatoCreacion } from './dto/pelicula-formato-creacion.dto';
import { isEnPeriodoPreventa } from '../../../shared/helpers/fechas';
@Service()
export class PeliculaFormatoService {

    private readonly nombreTablaPeliculaFormato = "pelicula_formatos";
    private readonly tablaPeliculaFormato = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaFormato);

    public async crear(idPelicula:string, formatos:PeliculaFormatoCreacion[]):Promise<void>{
        
        formatos.forEach(formato=>formato.id_pelicula = idPelicula);
        const {error} = await this.tablaPeliculaFormato.insert(formatos);
        if(error){
            throw Error(error.message);
        }
        console.log("Formatos de pelicula insertados");
    }

    // Unica regla del precio de una entrada (la usan la pantalla de compra y la confirmacion):
    // dentro del periodo de preventa se cobra el precio de preventa del formato, si lo tiene; si no, el precio normal
    public async getPrecioEntrada(idPelicula: string, formato: TipoFormatoEnum, fechaEstreno: string, precioFormato: number): Promise<number>{

        if(!isEnPeriodoPreventa(fechaEstreno)){
            return precioFormato;
        }

        const {data, error} = await this.tablaPeliculaFormato.select("precio_preventa")
            .eq("id_pelicula", idPelicula).eq("tipo_formato", formato).single();
        if(error){
            throw new Error(error.message);
        }
        return data.precio_preventa ?? precioFormato;
    }

    public get formatosSQL():string{
        // Sin spread: cada formato llega como objeto con su precio de preventa (null = sin preventa)
        return `peliculaFormato:${this.nombreTablaPeliculaFormato}(tipo_formato, precio_preventa)`;
    }
}
