import { inject, Service } from '@angular/core';
import { UsuarioModel } from "./../../models/usuarios/usuario.model";
import { SupabaseService } from './../supabase/supabase.service';
import { AuthService } from '../supabase/auth.service';
import { UsuarioLoginModel } from '../../models/usuarios/usuario-login.model';

@Service()
export class UsuarioService {

    private readonly nombreTablaUsuario = "usuarios";
    private readonly tablaUsuario = inject(SupabaseService).Supabase.from(this.nombreTablaUsuario);
    
    // Mejorar esta funcion
    public async getUsuarioPorId(id: string): Promise<UsuarioModel>{
        const {data, error} = await this.tablaUsuario.select("*").eq("id",id).single();
        
        if(error || data === null){
            console.log("ERROR");
            console.error(error)
        }
        return data as UsuarioModel;
    }
    
    public async crear(usuario: UsuarioModel):Promise<void>{
        
        const {data,error} = await this.tablaUsuario.insert(usuario).select().single();

        if(error){
            console.error(error.message);
        }
        if(!data){
            console.error("No se inserto ningun usuario");
        }
        else{console.log(`Usuario creado con exito ${data}`)} 
    }
}
