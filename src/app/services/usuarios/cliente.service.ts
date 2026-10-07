import { Service } from '@angular/core';
import { ClienteModel } from '../../models/usuarios/cliente.model';
import { SupabaseService } from '../supabase/supabase.service';
import { inject } from '@angular/core';
import { UsuarioService } from './usuario.service';
import { AuthService } from '../supabase/auth.service';
@Service()
export class ClienteService {
    
    private readonly nombreTabla = "clientes";
    private readonly tabla = inject(SupabaseService).Supabase.from(this.nombreTabla);
    private readonly usuarioS = inject(UsuarioService)
    private readonly authS = inject(AuthService); 
    
    public async crear(cliente: ClienteModel, contrasenia:string):Promise<void>{
        
        if(!cliente){
            console.error(`Parametro incorrecto`);
            return ;
        }

        const {data, error} = await this.tabla.insert(cliente).select().single();

        if(error){
            console.error(error.message);
            return ;
        }

        if(!data){
            console.error("No se hizo la insercion del cliente");
            return;
        }
        else{console.log(`Cliente insertado: ${data}`)}
        
        await this.usuarioS.crear(cliente.usuario);
        await this.authS.registrar({mail:cliente.usuario.mail, contrasenia}) // Los admin no crean clientes, entonces los usuarios lo usan para registrarse 
    }

}
