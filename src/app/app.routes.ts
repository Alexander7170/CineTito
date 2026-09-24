import { Routes } from '@angular/router';
import { esRolUsuarioGuard } from './guards/es-rol-usuario-guard';
import { RolUsuarioEnum } from './enums/rol-usuario.enum';
import { estaLogueadoGuard } from './guards/esta-logueado-guard';
export const routes: Routes = [
    {
        path: "sala",
        loadComponent: () => import("./pages/sala/sala").then(m => m.Sala)
    },
    {
        path:"login",
        loadComponent: () => import("./components/form-login/form-login").then(m=>m.FormLogin)
    },
    {
        path:"admin",
        data:{rolPermitido: RolUsuarioEnum.ADMINISTRADOR},
        canActivate: [esRolUsuarioGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/admin/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"empleado",
        data:{rolPermitido: RolUsuarioEnum.EMPLEADO},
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
        data:{rolPermitido: RolUsuarioEnum.CLIENTE},
        canActivate: [esRolUsuarioGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/cliente/home/home").then(m=>m.Home)
            }
        ]
    }, 
    {
        path:"anonimo",
        data:{rolPermitido: RolUsuarioEnum.ANONIMO},
        canActivate:[esRolUsuarioGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/anonimo/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"perfil",
        data:{rolNoPermitido: RolUsuarioEnum.ANONIMO},
        canActivate:[estaLogueadoGuard],
        loadComponent: ()=>import("./pages/perfil/perfil").then(m =>m.Perfil)
    },
    {
        path: "**",
        redirectTo:"anonimo/home"
    }
];
