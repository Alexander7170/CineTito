import { Service, inject, signal, WritableSignal} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Router } from '@angular/router';
import { UsuarioLoginModel } from '../models/usuario-login.model';
import { User } from '@supabase/supabase-js';
@Service()
export class AuthService {
private routerS = inject(Router);
private auth =  inject(SupabaseService).Auth;
public usuarioActual: WritableSignal< User| null> = signal(null);

constructor() {
    this.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
            this.usuarioActual.set(session.user);
            this.routerS.navigateByUrl('/home');
        }
        else {
            this.usuarioActual.set(null);
            this.routerS.navigateByUrl('/auth/login');
        }
    }); 
}

public async registrar(usuarioLogin: UsuarioLoginModel) {
    const respuesta = await this.auth.signUp({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia
    });
    console.log(respuesta);
}

async loguear(usuarioLogin: UsuarioLoginModel) {
    const { data, error } = await this.auth.signInWithPassword({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia,
    });
    console.log(data, error);
}

async cerrarSesion() {
    const { error } = await this.auth.signOut();
}

}
