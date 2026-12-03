import { Service } from '@angular/core';
import { DatosCreacionCliente } from './dto/datos-creacion-cliente.dto';
import { ClienteModel } from './cliente.model';
import { ClienteModelVisualizacion } from './dto/cliente-model-visualizacion.dto';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { inject } from '@angular/core';
import { UsuarioService } from '../usuario/usuario.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { UsuarioTabla } from '../usuario/usuario.tabla';
import { RolUsuarioEnum } from '../usuario/rol-usuario.enum';
import { AuthModel } from '../../../core/supabase/auth.dto';
import { IdNoExiste } from '../../../core/errores-propios/id-no-existe.error';
import { CuponesDeClientesServices } from '../../gestion-cupones/cupones-de-clientes/cupones-de-clientes.services';
@Service()
export class ClienteService {
    
    private readonly nombreTabla = "clientes";
    private readonly tabla = inject(SupabaseService).Supabase.from(this.nombreTabla);
    private readonly usuarioS = inject(UsuarioService)
    private readonly authS = inject(AuthService);
    private readonly cuponesDeClientesS = inject(CuponesDeClientesServices);

    public async registrarse(userCreacion: DatosCreacionCliente):Promise<void>{

        const authModel: AuthModel ={ email:userCreacion.mail, password: userCreacion.contrasenia};

        const idUserAuth = await this.authS.registrarse(authModel);

        const usuarioNuevo:UsuarioTabla= {
            id:idUserAuth,
            nombre: userCreacion.nombre,
            apellido: userCreacion.apellido,
            mail: userCreacion.mail,
            rol: RolUsuarioEnum.CLIENTE,
            rol_admin_id: null
        }
        
        await this.usuarioS.registrarUsuario(usuarioNuevo);

        const clienteNuevo:ClienteModel ={
            id: usuarioNuevo.id,
            color_ojos: userCreacion.color_ojos,
            dias_vacaciones: userCreacion.dias_vacaciones,
            tipo_sangre: userCreacion.tipo_sangre,
            fecha_nacimiento: userCreacion.fecha_nacimiento, // No es after today
            credito:0, // Puntos no es negativo
            puntos:0 // Puntos no son negativos
        }

        const {error} = await this.tabla.insert(clienteNuevo);

        if(error){
            throw new Error(error.message);
        }
        
        // Asignar cupon de primera compra
        await this.cuponesDeClientesS.crearCuponPrimeraCompra(idUserAuth);
    }


    public async getClientePorID(id:string):Promise<ClienteModelVisualizacion>{

        const {data, error} = await this.tabla.select("*, ...usuarios(nombre, apellido, mail)").eq("id",id).single<ClienteModelVisualizacion>();

        if(error){
            throw new Error(error.message);
        }
        if(!data){
            throw new IdNoExiste();
        }
        return data;
    }


    // Mismo criterio que mayorEdadGuard: nacio en la fecha de hoy hace 50 años o antes
    public async getClientesMayor50():Promise<ClienteModelVisualizacion[]>{

        const fechaLimite = new Date();
        fechaLimite.setFullYear(fechaLimite.getFullYear() - 50);
        const fechaLimiteTexto = `${fechaLimite.getFullYear()}-${String(fechaLimite.getMonth() + 1).padStart(2, '0')}-${String(fechaLimite.getDate()).padStart(2, '0')}`;

        const {data, error} = await this.tabla.select("*, ...usuarios(nombre, apellido, mail)")
            .lte("fecha_nacimiento", fechaLimiteTexto)
            .overrideTypes<ClienteModelVisualizacion[], {merge: false}>();

        if(error){
            throw new Error(error.message);
        }
        return data;
    }


    public async updatePuntos(idCliente:string, puntos:number):Promise<void>{

        if(puntos < 0){
            throw new Error("Los puntos no pueden ser negativos")
        }

        const {error} = await this.tabla.update({"puntos":puntos}).eq("id", idCliente);

        if(error){
            throw new Error(error.message);
        }
    }


    public async updateCredito(idCliente:string, credito:number):Promise<void>{

        if(credito < 0){
            throw new Error("el credito no puede ser negativo")
        }

        const {error} = await this.tabla.update({"credito":credito}).eq("id", idCliente);

        if(error){
            throw new Error(error.message);
        }
    }


}
