import { inject, Service } from '@angular/core';
import { UsuarioModel } from "./usuario.model";
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { UsuarioTabla } from './usuario.tabla';
import { RolUsuarioEnum } from './rol-usuario.enum';
import { MailOcupadoError } from '../../../core/errores-propios/mail-ocupado.error';
import { UsuarioConRolAdminDTO } from './dto/usuario-con-rol-admin.dto';

@Service()
export class UsuarioService {

    private readonly nombreTablaUsuario = "usuarios";
    private readonly tablaUsuario = inject(SupabaseService).Supabase.from(this.nombreTablaUsuario);
    private readonly authService = inject(AuthService);
    private readonly selectConRolAdmin = "*, rol_admin:rol_admin_id(id, nombre, roles_con_zonas(zona))";

    public async getUsuarioPorId(id: string): Promise<UsuarioModel>{

        const {data, error} = await this.tablaUsuario.select(this.selectConRolAdmin).eq("id",id).single<UsuarioConRolAdminDTO>();

        if(error){
            throw new Error(error.message);
        }
        return this.mapearAModel(data);
    }


    public async registrarUsuario(usuario: UsuarioTabla):Promise<string>{

        const {data,error} = await this.tablaUsuario.insert(usuario).select("id").single();

        if(error){
            if(error.code === "23505"){
                throw new MailOcupadoError()
            }
            throw new Error(error.message);
        }
        return data.id
    }

    public async asignarRolAdminAlUsuario(usuario:UsuarioModel,idRolAdmin:string|null){

        if(usuario.rol !== RolUsuarioEnum.ADMINISTRADOR) throw new Error("Solo se puede asignar el rol a usuarios administradores")

        const {data, error} = await this.tablaUsuario.update({rol_admin_id:idRolAdmin}).eq("id",usuario.id).select("id");

        if(error) throw new Error(error.message);
        if(data.length === 0) throw new Error("No se pudo asignar el rol al usuario");

    }

    public async getUsuariosAdministradores():Promise<UsuarioModel[]>{

        const {data,error} = await this.tablaUsuario.select(this.selectConRolAdmin).eq("rol",RolUsuarioEnum.ADMINISTRADOR)
            .overrideTypes<UsuarioConRolAdminDTO[], {merge: false}>();

        if(error) throw new Error(error.message);

        return data.map(usuario => this.mapearAModel(usuario));
    }


    public async getUserLogueado():Promise<UsuarioModel|null>{

        const id = await this.authService.getIdUserLogueado();

        if(!id){
            return null // Puede no estar logueado, no tiene porque lanzar error
        }

        const {data,error} = await this.tablaUsuario.select(this.selectConRolAdmin).eq("id",id).single<UsuarioConRolAdminDTO>();
        if(error){
            throw new Error(error.message);
        }
        return this.mapearAModel(data);
    }

    public async getRolPorId(id:string):Promise<RolUsuarioEnum>{
        const usuario = await this.getUsuarioPorId(id);
        return usuario.rol
    }

    public async getRolUserLogueado():Promise<RolUsuarioEnum>{
        const usuarioModel = await this.getUserLogueado();
        if(!usuarioModel){
            return RolUsuarioEnum.ANONIMO
        }
        return usuarioModel.rol;
    }

    private mapearAModel(usuario: UsuarioConRolAdminDTO): UsuarioModel {

        return {
            id: usuario.id,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            mail: usuario.mail,
            rol: usuario.rol,
            rol_admin: usuario.rol_admin ? {
                id: usuario.rol_admin.id,
                nombre: usuario.rol_admin.nombre,
                zonasQueCubre: usuario.rol_admin.roles_con_zonas.map(fila => fila.zona)
            } : null
        };
    }

}
