import { Routes } from '@angular/router';
import { esRolUsuarioGuard } from './guards/es-rol-usuario-guard';
import { RolUsuarioEnum } from './enums/rol-usuario.enum';
import { mayorEdadGuard } from './guards/mayor-edad-guard';
export const routes: Routes = [
    {
        path:"administrador",
        data:{rolesPermitidos: [RolUsuarioEnum.ADMINISTRADOR]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=>import("./pages/administrador/administrador").then(m=>m.Administrador),
        loadChildren: ()=>import ("./pages/administrador/administrador.routes").then(m=>m.RUTAS_ADMINISTRADOR)
    },
    {
        path:"empleado",
        data:{rolesPermitidos: [RolUsuarioEnum.EMPLEADO]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=>import("./pages/empleado/empleado").then(m=>m.Empleado),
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
        loadComponent: ()=> import("./pages/cliente/cliente").then(m=>m.Cliente),
        canActivate: [esRolUsuarioGuard],
        loadChildren:()=>import ("./pages/cliente/cliente.routes").then(m => m.RUTAS_CLIENTES)
    },
    {
        path:"compra/:id",
        canActivate:[mayorEdadGuard],
        loadComponent: ()=>import ("./pages/compra/compra").then(m=>m.Compra),
        loadChildren:()=>import("./pages/compra/compra.routes").then(m=>m.routes)
    },
    /*{
        path:"perfil",
        data:{rolPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate:[esRolUsuarioGuard],
        loadComponent: ()=>import("./pages/cliente/perfil/perfil").then(m =>m.Perfil)
    },*/
    {
        path: "**",
        redirectTo:"cliente/home"
    }
];
