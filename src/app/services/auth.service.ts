import { Service, inject, signal, WritableSignal} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { UsuarioLoginModel } from '../models/usuario-login.model';
import { User } from '@supabase/supabase-js';
import { NavegacionService } from './navegacion.service';
import { UsuarioService } from './usuario.service';
@Service()
export class AuthService {
private navegacionService = inject(NavegacionService);
private auth =  inject(SupabaseService).auth;
public usuarioActual: WritableSignal< User| null> = signal(null);
constructor() {
    this.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
            this.usuarioActual.set(session.user);
            this.navegacionService.navegarAHomePorId(session.user.id);
        }
        else {
            this.usuarioActual.set(null);
            this.navegacionService.navegarAHomePorId(null);
        }
    }); 
}

public async registrar(usuarioLogin: UsuarioLoginModel):Promise<void>{
    const respuesta = await this.auth.signUp({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia
    });
    console.log(respuesta);
}

async loguear(usuarioLogin: UsuarioLoginModel):Promise<void> {
    const { data, error } = await this.auth.signInWithPassword({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia,
    });
    console.log(data, error);
}

async cerrarSesion():Promise<void>{
    const { error } = await this.auth.signOut();
    console.log("Cerro sesion")
}

}
