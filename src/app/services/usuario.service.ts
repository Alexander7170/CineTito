import { inject, Service } from '@angular/core';
import { UsuarioModel } from '../models/usuario.model';
import { SupabaseService } from './supabase/supabase.service';

@Service()
export class UsuarioService {

    private tablaUsuario = inject(SupabaseService).tablaUsuarios;

    public async getUsuarioPorId(id: string): Promise<UsuarioModel>{
        const {data, error} = await this.tablaUsuario.select("*").eq("id",id).single();
        if(error || data === null){
            console.log("ERROR");
            console.error(error)
        }
        return data as UsuarioModel;
    }
}
