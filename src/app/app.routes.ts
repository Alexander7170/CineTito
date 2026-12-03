import { Routes } from '@angular/router';
import { esRolUsuarioGuard } from './core/guards/es-rol-usuario-guard';
import { RolUsuarioEnum } from './features/gestion-usuarios/usuario/rol-usuario.enum';
import { mayorEdadGuard } from './core/guards/mayor-edad-guard';
export const routes: Routes = [
    {
        path: "",
        loadComponent: ()=>import("./pages/home").then(m=>m.Home),
        children: [
            {
                path:"administrador",
                data:{rolesPermitidos: [RolUsuarioEnum.ADMINISTRADOR]},
                canActivate: [esRolUsuarioGuard],
                loadChildren: ()=>import ("./pages/administrador/administrador.routes").then(m=>m.RUTAS_ADMINISTRADOR)
            },
            {
                path:"empleado/home",
                data:{rolesPermitidos: [RolUsuarioEnum.EMPLEADO]},
                canActivate: [esRolUsuarioGuard],
                loadComponent:()=>import("./pages/empleado/home/home").then(m=>m.Home)
            },
            {
                path:"cliente",
                data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE, RolUsuarioEnum.ANONIMO]},
                canActivate: [esRolUsuarioGuard],
                loadChildren:()=>import ("./pages/cliente/cliente.routes").then(m => m.RUTAS_CLIENTES)
            },
            {
                path:"gestor",
                data:{rolesPermitidos:[RolUsuarioEnum.GESTOR]},
                canActivate:[esRolUsuarioGuard],
                loadChildren:()=>import ("./pages/gestor/gestor.routes").then(m=>m.RUTAS_GESTOR)
            },
            {
                path:"",
                pathMatch:"prefix",
                redirectTo:"cliente/home"
            },
            
        ]
    },
    {
        path:"compra/:id",
        canActivate:[mayorEdadGuard],
        loadComponent: ()=>import ("./pages/compra/compra").then(m=>m.Compra),
        loadChildren:()=>import("./pages/compra/compra.routes").then(m=>m.routes)
    },
    {
        path:"registro",
        loadComponent: ()=>import("./pages/registro/registro").then(m=>m.Registro)
    },
    {
        path: "error",
        loadComponent: ()=>import("./pages/error/error").then(m=>m.PaginaError)
    },
    {
        path: "**",
        redirectTo:"cliente/home"
    }
];
