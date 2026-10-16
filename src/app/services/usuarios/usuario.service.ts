import { inject, Service } from '@angular/core';
import { UsuarioModel } from "./../../models/usuarios/usuario.model";
import { SupabaseService } from './../supabase/supabase.service';
import { AuthService } from '../supabase/auth.service';
import { AuthModel } from '../../models/usuarios/auth.model';

@Service()
export class UsuarioService {

    private readonly nombreTablaUsuario = "usuarios";
    private readonly tablaUsuario = inject(SupabaseService).Supabase.from(this.nombreTablaUsuario);
    

    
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

    
    public async crear(usuario: UsuarioModel):Promise<void>{
        
        const {data,error} = await this.tablaUsuario.insert(usuario).select("id").single();

        if(error){
            throw new Error(error.message);
        }
        console.log(`Usuario creado con exito ${data}`)
    }


    public async estaMailOcupado(mail:string):Promise<boolean>{ 
        if(!mail){
            console.error("El mail no es un string");
        }
        const {data, error} = await this.tablaUsuario.select("mail").eq("mail",mail);

        if(error){
            throw new Error(error.message);
        }
        return data!.length === 1;
    }
}
