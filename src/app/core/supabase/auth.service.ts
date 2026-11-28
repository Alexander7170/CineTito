import { Service, inject} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { AuthModel } from './auth.dto';
import { UserNoLogueado } from '../errores-propios/user-no-logueado.error';
import { LoginInvalidaError } from '../errores-propios/login-invalida.error';
import { MailOcupadoError } from '../errores-propios/mail-ocupado.error';
@Service()
export class AuthService {

private auth =  inject(SupabaseService).Supabase.auth;


public async registrarse(usuarioLogin: AuthModel):Promise<string>{
    
    const {data, error} = await this.auth.signUp(usuarioLogin);
    if(error){
        if(error.code === "user_already_exists"){
            throw new MailOcupadoError();
        }
        throw new Error(error.message);
    }
    return data.user!.id;
}


public async loguearse(usuarioLogin: AuthModel):Promise<string> {
    const { data, error } = await this.auth.signInWithPassword(usuarioLogin);
    if(error){
        if(error.code === "invalid_credentials"){
            throw new LoginInvalidaError();
        }
        throw new Error(error.message);
    }
    return data.user.id;
}


public async cerrarSesion():Promise<void>{
    
    const { error } = await this.auth.signOut();
    if(error){
        throw new Error(error.message);
    }
}


public async getIdUserLogueado():Promise<string|null>{

    const { data, error } = await this.auth.getSession();

    if(error){
        throw new Error(error.message);
    }

    if(!data.session){
        return null //Si no tiene sesion, es anonimo, puede entrar, no es considerado error
    }
    return data.session.user.id;
}

}
