import { Service, inject, signal, WritableSignal} from '@angular/core';
import { Supabase } from './supabase';
import { Router } from '@angular/router';
import { IUsuarioLogin } from '../interfaces/IUsuarioLogin';
import { Session, User } from '@supabase/supabase-js';
@Service()
export class Auth {

private supabaseS = inject(Supabase);
private routerS = inject(Router);

public usuarioActual: WritableSignal< User| null> = signal(null);

constructor() {
    this.supabaseS.Supabase.auth.onAuthStateChange((event, session) => {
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

public async registrar(usuarioLogin: IUsuarioLogin) {
    const respuesta = await this.supabaseS.Supabase.auth.signUp({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia
    });
    console.log(respuesta);
}

async loguear(usuarioLogin: IUsuarioLogin) {
    const { data, error } = await this.supabaseS.Supabase.auth.signInWithPassword({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia,
    });
    console.log(data, error);
}

async cerrarSesion() {
    const { error } = await this.supabaseS.Supabase.auth.signOut();
}

}
