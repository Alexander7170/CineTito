import { Service, inject, signal, WritableSignal} from '@angular/core';
import { SupabaseService } from './supabase.service';
import { NavegacionService } from '../navegacion.service';
import { UsuarioService } from '../usuario.service';
import { UsuarioLoginModel } from '../../models/usuario-login.model';
import { RolUsuarioEnum } from '../../enums/rol-usuario.enum';
@Service()
export class AuthService {

private navegacionService = inject(NavegacionService);
private usuarioService = inject(UsuarioService);
private auth =  inject(SupabaseService).Supabase.auth;
private idUsuarioActual: WritableSignal<string|null> = signal(null);

constructor() {
    /* Solo setea el usuario actual si hay sesion o no, no redirige al home */
    this.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
            this.idUsuarioActual.set(session.user.id);
        }
        else {
            this.idUsuarioActual.set(null);
        }
    }); 
}

public async registrar(usuarioLogin: UsuarioLoginModel):Promise<void>{
    const {data, error} = await this.auth.signUp({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia
    });
    if(error){
        console.log(error);
    }
    this.idUsuarioActual.set(data.user!.id);
    this.navegacionService.navegarAHome(await this.rolDelUsuario());
}

public async loguear(usuarioLogin: UsuarioLoginModel):Promise<void> {
    const { data, error } = await this.auth.signInWithPassword({
        email: usuarioLogin.mail,
        password: usuarioLogin.contrasenia,
    });
    
    if(error){
        console.log(error);
    }
    this.idUsuarioActual.set(data.user!.id);
    this.navegacionService.navegarAHome(await this.rolDelUsuario());
}

public async cerrarSesion():Promise<void>{
    const { error } = await this.auth.signOut();
    if(error){
        console.log(error);
    }
    this.idUsuarioActual.set(null);
    this.navegacionService.navegarAHome(await this.rolDelUsuario())
    
}

/* Con este metodo solo expongo el rol del usuario, no al usuario en si.*/

public async rolDelUsuario():Promise<RolUsuarioEnum>{
    const { data: { session }, error } = await this.auth.getSession();
    if(!session?.user){
        return RolUsuarioEnum.ANONIMO;
    }
    const usuarioRegistrado = await this.usuarioService.getUsuarioPorId(session.user.id);
    return usuarioRegistrado.rol;
}

/* Lee el signal, asi la vista que lo use se actualiza sola al loguearse o cerrar sesion. Si es null no hay sesion.*/
public getIdUsuarioActual(): string|null{
    return this.idUsuarioActual();
}

}
