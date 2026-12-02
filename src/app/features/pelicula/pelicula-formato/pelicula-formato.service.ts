import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { PeliculaFormatoCreacion } from './dto/pelicula-formato-creacion.dto';
@Service()
export class PeliculaFormatoService {

    private readonly nombreTablaPeliculaFormato = "pelicula_formatos";
    private readonly table = inject(SupabaseService).Supabase.from(this.nombreTablaPeliculaFormato);

    public async crear(idPelicula:string, formatos:PeliculaFormatoCreacion[]):Promise<void>{
        
        formatos.forEach(formato=>formato.id_pelicula = idPelicula);
        const {error} = await this.table.insert(formatos);
        if(error){
            throw Error(error.message);
        }
        console.log("Formatos de pelicula insertados");
    }

    
    /*
    private mapearDataAPreciosBaseModel(formato:FormatoModel, peliculaFormatoTabla: PeliculaFormatoTabla):PreciosBaseModel{
        return{
            peliculaId: peliculaFormatoTabla.id_pelicula,
            precioEspecialPreventa: peliculaFormatoTabla.precio_preventa,
            precioBase: formato.precio,
            puntosCanje: formato.puntos
        }
    }
    public async getPrecioBaseDePeliculas(peliculasIDs:string[]): Promise<PreciosBaseModel[]>{

        const {data, error} = await this.table.select<"*",PeliculaFormatoTabla>("*").in("id_pelicula", peliculasIDs)
        
        if(error){
            throw new Error(error.message);
        }
        
        const formatos = await this.formatoService.getAll();

        const preciosBase =  data.map(p=>{
            const formato = formatos.find(formato=>formato.tipo === p.tipo_formato);
            if(!formato){
                throw new Error("No se encontro un formato posible");
            }
            return this.mapearDataAPreciosBaseModel(formato,p);
        })

        return preciosBase;
    }
    */
}
