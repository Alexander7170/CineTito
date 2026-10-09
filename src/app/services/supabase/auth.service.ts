import { Service, inject, signal} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { NavegacionService } from '../navegacion.service';
import { UsuarioService } from './../usuarios/usuario.service';
import { AuthModel } from '../../models/usuarios/auth.model';
import { RolUsuarioEnum } from '../../enums/rol-usuario.enum';
import { UsuarioModel } from '../../models/usuarios/usuario.model';
import { Session } from '@supabase/supabase-js';
@Service()
export class AuthService {

private navegacionService = inject(NavegacionService);
private usuarioService = inject(UsuarioService);
private auth =  inject(SupabaseService).Supabase.auth;
private rolDelUsuarioActual = signal<RolUsuarioEnum>(RolUsuarioEnum.ANONIMO);


public async registrar(usuarioLogin: AuthModel):Promise<string|null>{
    const {data, error} = await this.auth.signUp({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia
    });
    if(error){
        console.error(error);
        return null;
    }
    /* No redirige, crea un usuario nuevo, loguearse si redirige*/
    console.log("Usuario insertado en tabla Auth");
    return data.user!.id;
}


public async loguear(usuarioLogin: AuthModel):Promise<boolean> {
    const { data, error } = await this.auth.signInWithPassword({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia,
    });
    if(error){
        console.error(error);
        return false;
    }
    await this.actualizarRolActual(data.session);
    this.navegacionService.navegarAHome(this.rolDelUsuarioActual());
    return true;
}



public async cerrarSesion():Promise<void>{
    
    const { error } = await this.auth.signOut();
    if(error){
        console.log(error);
    }
    this.rolDelUsuarioActual.set(RolUsuarioEnum.ANONIMO);
    this.navegacionService.navegarAHome(this.rolDelUsuarioActual())
    
}

public async inicializarPagina():Promise<void>{

    const { data: { session }, error } = await this.auth.getSession();
    await this.actualizarRolActual(session)
}

private async actualizarRolActual(session: Session|null):Promise<void>{

    if(!session?.user){
        this.rolDelUsuarioActual.set(RolUsuarioEnum.ANONIMO);
    }
    else{
        const usuarioRegistrado:UsuarioModel|null = await this.usuarioService.getUsuarioPorId(session.user.id);
        if(!usuarioRegistrado){
            console.error("No existe el usuario registrado, no se puede obtener el rol")
            return;
        }
        this.rolDelUsuarioActual.set(usuarioRegistrado.rol);
    }
}

public get rolUser():RolUsuarioEnum{
    return this.rolDelUsuarioActual();
}

}
