import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { PropuestaPendienteError } from '../../../core/errores-propios/propuesta-pendiente.error';
import { ErroresCodigosEnum } from '../../../core/errores-propios/errores-codigos.enum';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { PropuestaPeliculaTabla } from './propuesta-pelicula.tabla';
import { PropuestaPeliculaModel } from './propuesta-pelicula.model';
import { PropuestaPeliculaCreacionDTO } from './dto/propuesta-pelicula-creacion.dto';
import { PropuestaPeliculaConClienteDTO } from './dto/propuesta-pelicula-con-cliente.dto';
import { EstadoPropuestaEnum } from './estado-propuesta.enum';

@Service()
export class PropuestaPeliculaService {

    private readonly tableName = "propuestas_peliculas";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


    public async proponer(propuesta: PropuestaPeliculaCreacionDTO, idCliente: string): Promise<void> {

        const { error } = await this.table.insert({ ...propuesta, id_cliente: idCliente });

        if(error){
            if(error.code === ErroresCodigosEnum.PROPUESTA_REPETIDA_PENDIENTE) throw new PropuestaPendienteError();
            throw new Error(error.message);
        }
    }

    public async getMiPropuestaPendiente(idCliente: string): Promise<PropuestaPeliculaTabla | null> {

        const { data, error } = await this.table.select("*")
            .eq("id_cliente", idCliente).eq("estado", EstadoPropuestaEnum.PENDIENTE)
            .maybeSingle<PropuestaPeliculaTabla>();

        if(error) throw new Error(error.message);

        return data;
    }

    public async getMisPropuestas(idCliente: string): Promise<PropuestaPeliculaTabla[]> {

        const { data, error } = await this.table.select("*")
            .eq("id_cliente", idCliente)
            .order("created_at", { ascending: false })
            .overrideTypes<PropuestaPeliculaTabla[], { merge: false }>();

        if(error) throw new Error(error.message);

        return data;
    }

    public async getPendientes(): Promise<PropuestaPeliculaModel[]> {

        const { data, error } = await this.table.select("*, cliente:clientes(...usuarios(nombre, apellido, mail))")
            .eq("estado", EstadoPropuestaEnum.PENDIENTE)
            .order("created_at", { ascending: true })
            .overrideTypes<PropuestaPeliculaConClienteDTO[], { merge: false }>();

        if(error) throw new Error(error.message);

        return data.map(propuesta => this.mapearAModel(propuesta));
    }

    public async getPorId(id: string): Promise<PropuestaPeliculaTabla> {

        const { data, error } = await this.table.select("*").eq("id", id).maybeSingle<PropuestaPeliculaTabla>();

        if(error) throw new Error(error.message);
        if(!data) throw new IdNoExiste("No existe una propuesta con ese id");

        return data;
    }

    public async aceptar(id: string): Promise<void> {
        await this.resolver(id, EstadoPropuestaEnum.ACEPTADA);
    }

    public async rechazar(id: string): Promise<void> {
        await this.resolver(id, EstadoPropuestaEnum.RECHAZADA);
    }

    private async resolver(id: string, estado: EstadoPropuestaEnum): Promise<void> {

        const { data, error } = await this.table.update({ estado }).eq("id", id).select("id");

        if(error) throw new Error(error.message);
        if(data.length === 0) throw new Error("La propuesta no existe o ya fue resuelta");
    }

    private mapearAModel(propuesta: PropuestaPeliculaConClienteDTO): PropuestaPeliculaModel {

        return {
            id: propuesta.id,
            titulo: propuesta.titulo,
            descripcion: propuesta.descripcion,
            motivo: propuesta.motivo,
            estado: propuesta.estado,
            fechaPropuesta: new Date(propuesta.created_at),
            nombreCliente: propuesta.cliente.nombre,
            apellidoCliente: propuesta.cliente.apellido,
            mailCliente: propuesta.cliente.mail
        };
    }

}
