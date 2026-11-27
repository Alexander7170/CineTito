import { Service, inject, signal} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { NavegacionService } from '../../shared/services/navegacion.service';
import { UsuarioService } from '../../features/usuario/usuario.service';
import { AuthModel } from '../../features/usuario/dto/auth.dto';
import { RolUsuarioEnum } from '../../features/usuario/rol-usuario.enum';
import { Session } from '@supabase/supabase-js';
import { UsuarioModel } from '../../features/usuario/usuario.model';
@Service()
export class AuthService {

private navegacionService = inject(NavegacionService);
private usuarioService = inject(UsuarioService);
private auth =  inject(SupabaseService).Supabase.auth;
private rolDelUsuarioActual = signal<RolUsuarioEnum>(RolUsuarioEnum.ANONIMO);


public async registrar(usuarioLogin: AuthModel):Promise<string>{
    const {data, error} = await this.auth.signUp(usuarioLogin);
    if(error){
        throw new Error(error.message);
    }
    /* No redirige, crea un usuario nuevo, loguearse si redirige*/
    console.log("Usuario insertado en tabla Auth");
    return data.user!.id;
}


public async loguear(usuarioLogin: AuthModel):Promise<boolean> {
    const { data, error } = await this.auth.signInWithPassword(usuarioLogin);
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
        throw new Error(error.message);
    }
    this.rolDelUsuarioActual.set(RolUsuarioEnum.ANONIMO);
    this.navegacionService.navegarAHome(this.rolDelUsuarioActual())
    
}


public async inicializarPagina():Promise<void>{

    const { data: { session }, error } = await this.auth.getSession();
    await this.actualizarRolActual(session)
}


public get rolUser():RolUsuarioEnum{
    return this.rolDelUsuarioActual();
}


private async actualizarRolActual(session: Session|null):Promise<void>{

    if(!session?.user){
        this.rolDelUsuarioActual.set(RolUsuarioEnum.ANONIMO);
    }
    else{
        const usuarioRegistrado = await this.usuarioService.getUsuarioPorId(session.user.id);
        this.rolDelUsuarioActual.set(usuarioRegistrado.rol);
    }
}



public async getIdUsuarioActual():Promise<string|null>{

    const { data, error } = await this.auth.getSession();
    if(error){
        throw new Error(error.message);
    }
    return data.session? data.session.user.id: null;
}

}
