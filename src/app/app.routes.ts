import { Routes } from '@angular/router';
import { esRolUsuarioGuard } from './guards/es-rol-usuario-guard';
import { RolUsuarioEnum } from './enums/rol-usuario.enum';
import { estaLogueadoGuard } from './guards/esta-logueado-guard';
export const routes: Routes = [
    {
        path:"login",
        loadComponent: () => import("./pages/login/login").then(m=>m.Login)
    },
    {
        path:"administrador",
        data:{rolesPermitidos: [RolUsuarioEnum.ADMINISTRADOR]},
        canActivate: [esRolUsuarioGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/administrador/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"empleado",
        data:{rolesPermitidos: [RolUsuarioEnum.EMPLEADO]},
        canActivate: [esRolUsuarioGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/empleado/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"cliente",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE, RolUsuarioEnum.ANONIMO]},
        canActivate: [esRolUsuarioGuard],
        loadChildren:()=>import ("./pages/cliente/cliente.routes").then(m => m.RUTAS_CLIENTES)
    }, 
    {
        path:"perfil",
        data:{rolNoPermitido: RolUsuarioEnum.ANONIMO},
        canActivate:[estaLogueadoGuard],
        loadComponent: ()=>import("./pages/cliente/perfil/perfil").then(m =>m.Perfil)
    },
    {
        path: "**",
        redirectTo:"cliente/home"
    }
];
