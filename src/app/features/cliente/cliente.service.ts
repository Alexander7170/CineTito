import { Service } from '@angular/core';
import { DatosCreacionCliente } from './dto/datos-creacion-cliente.dto';
import { ClienteModel } from './cliente.model';
import { ClienteModelVisualizacion } from './dto/cliente-model-visualizacion.dto';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { inject } from '@angular/core';
import { UsuarioService } from '../usuario/usuario.service';
import { AuthService } from '../../core/supabase/auth.service';
import { UsuarioModel } from '../usuario/usuario.model';
import { RolUsuarioEnum } from '../usuario/rol-usuario.enum';
import { AuthModel } from '../usuario/dto/auth.dto';
import { IdNoExiste } from '../../core/errores-propios/id-no-existe.error';
import { MailOcupado } from '../../core/errores-propios/mail-ocupado.error';
import { CuponesDeClientesServices } from '../cupones-de-clientes/cupones-de-clientes.services';
@Service()
export class ClienteService {
    
    private readonly nombreTabla = "clientes";
    private readonly tabla = inject(SupabaseService).Supabase.from(this.nombreTabla);
    private readonly usuarioS = inject(UsuarioService)
    private readonly authS = inject(AuthService);
    private readonly cuponesDeClientesS = inject(CuponesDeClientesServices);

    public async crear(userCreacion: DatosCreacionCliente):Promise<void>{

        // Paso 0: Verificar mal
        const estaOcupadoMail = await this.usuarioS.estaMailOcupado(userCreacion.mail);
        if(estaOcupadoMail){
            throw new MailOcupado();
        }

        // Paso 1: Registrar usuario en tabla Auth
        const authModel: AuthModel =
        {
            email:userCreacion.mail,
            password: userCreacion.contrasenia
        };
        const idUserAuth = await this.authS.registrar(authModel);

        // Paso 2: Registrar usuario en tabla Usuarios
        const usuarioNuevo:UsuarioModel =
        {
            id:idUserAuth,
            nombre: userCreacion.nombre,
            apellido: userCreacion.apellido,
            mail: userCreacion.mail,
            rol: RolUsuarioEnum.CLIENTE
        }
        await this.usuarioS.crear(usuarioNuevo);

        //Paso 3: Registrar usuario en tabla Clientes
        const clienteNuevo:ClienteModel =
        {
            id: usuarioNuevo.id,
            color_ojos: userCreacion.color_ojos,
            dias_vacaciones: userCreacion.dias_vacaciones,
            tipo_sangre: userCreacion.tipo_sangre,
            fecha_nacimiento: userCreacion.fecha_nacimiento,
            credito:0,
            puntos:0
        }
        const {data, error} = await this.tabla.insert(clienteNuevo).select().single();

        if(error){
            throw new Error(error.message);
        }
        
        // Paso 4: Asignar cupon de primera compra
        await this.cuponesDeClientesS.crearCuponPrimeraCompra(idUserAuth);

        // Paso 5: Loguear al usuario al sistema, redirige a su home
        await this.authS.loguear(authModel);//Poner await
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

        const {error} = await this.tabla.update({"puntos":puntos}).eq("id", idCliente);

        if(error){
            throw new Error(error.message);
        }
    }


    public async updateCredito(idCliente:string, credito:number):Promise<void>{

        const {error} = await this.tabla.update({"credito":credito}).eq("id", idCliente);

        if(error){
            throw new Error(error.message);
        }
    }


}
