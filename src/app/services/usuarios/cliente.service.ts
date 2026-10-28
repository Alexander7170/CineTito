import { Service } from '@angular/core';
import { DatosCreacionCliente, ClienteModel, ClienteModelVisualizacion } from '../../models/usuarios/cliente.model';
import { SupabaseService } from '../supabase/supabase.service';
import { inject } from '@angular/core';
import { UsuarioService } from './usuario.service';
import { AuthService } from '../supabase/auth.service';
import { UsuarioModel } from '../../models/usuarios/usuario.model';
import { RolUsuarioEnum } from '../../enums/rol-usuario.enum';
import { AuthModel } from '../../models/usuarios/auth.model';
import { IdNoExiste } from '../../erroresPropios/IdNoExiste';
@Service()
export class ClienteService {
    
    private readonly nombreTabla = "clientes";
    private readonly tabla = inject(SupabaseService).Supabase.from(this.nombreTabla);
    private readonly usuarioS = inject(UsuarioService)
    private readonly authS = inject(AuthService); 
    
    public async crear(userCreacion: DatosCreacionCliente):Promise<void>{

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
        
        // Paso 4: Loguear al usuario al sistema, redirige a su home
        console.log(`Cliente insertado: ${data}`)
        this.authS.loguear(authModel);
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

    public async otorgarPuntos(idCliente:string, puntosPorMonto:number):Promise<void>{

        const cliente = await this.getClientePorID(idCliente);
        const puntos = cliente.puntos + puntosPorMonto;
        console.log("Puntos a otorgar: " + puntos)
        const {error} = await this.tabla.update({"puntos":puntos}).eq("id", idCliente);

        if(error){
            throw new Error(error.message);
        }

    }

}
