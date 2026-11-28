import { inject, Service } from '@angular/core';
import { UsuarioModel } from "./usuario.model";
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { AuthService } from '../../../core/supabase/auth.service';
import { UsuarioTabla } from './usuario.tabla';
import { RolUsuarioEnum } from './rol-usuario.enum';
import { MailOcupadoError } from '../../../core/errores-propios/mail-ocupado.error';

@Service()
export class UsuarioService {

    private readonly nombreTablaUsuario = "usuarios";
    private readonly tablaUsuario = inject(SupabaseService).Supabase.from(this.nombreTablaUsuario);
    private readonly authService = inject(AuthService);

    public async getUsuarioPorId(id: string): Promise<UsuarioModel>{

        const {data, error} = await this.tablaUsuario.select("*").eq("id",id).single();
        
        if(error){
            throw new Error(error.message);
        }
        const usuario:UsuarioModel = 
        {
            id: data.id,
            nombre: data.nombre,
            apellido: data.apellido,
            mail: data.mail,
            rol: data.rol,
        } 
        return usuario;
    }

    
    public async registrarUsuario(usuario: UsuarioModel):Promise<string>{
        
        const {data,error} = await this.tablaUsuario.insert(usuario).select("id").single();

        if(error){
            if(error.code === "23505"){
                throw new MailOcupadoError()
            }
            throw new Error(error.message);
        }
        return data.id
    }


    public async getUserLogueado():Promise<UsuarioModel|null>{

        const id = await this.authService.getIdUserLogueado();
        
        if(!id){
            return null // Puede no estar logueado, no tiene porque lanzar error
        }

        const {data,error} = await this.tablaUsuario.select<"*",UsuarioTabla>("*").eq("id",id).single();
        if(error){
            throw new Error();
        }
        return data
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

}
