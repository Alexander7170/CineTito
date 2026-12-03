import { Routes } from "@angular/router";
import { RolUsuarioEnum } from "../../features/gestion-usuarios/usuario/rol-usuario.enum";
import { esRolUsuarioGuard } from "../../core/guards/es-rol-usuario-guard";
import { sinPropuestaPendienteGuard } from "../../core/guards/sin-propuesta-pendiente-guard";
export const RUTAS_CLIENTES: Routes = [
    {
        path: "home",
        loadComponent: () =>import ("./home/home").then(m=>m.Home)
    },
    {
        path: "cartelera",
        loadComponent: () => import("./cartelera/cartelera").then(m => m.Cartelera)
    },
    { 
        path: "proximamente",
        loadComponent: () => import("./proximamente/proximamente").then(m => m.Proximamente)
    },
    {
        path:"pelicula/:id",
        loadComponent: () => import("./precompra/precompra").then(m =>m.Precompra)
    },
    {
        path:"compra/:id",
        loadComponent: () => import("./ver-compra/ver-compra").then(m =>m.VerCompra)
    },
    {
        path:"mi-perfil",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./mi-perfil/mi-perfil").then(m=>m.MiPerfil),
    },
    {
        path:"historial-canjes",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./historial-canjes/historial-canjes").then(m=>m.HistorialCanjes),
    },
    {
        path:"mis-compras",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./mis-compras/mis-compras").then(m=>m.MisCompras),
    },
    {
        path:"mis-peliculas",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./mis-peliculas/mis-peliculas").then(m=>m.MisPeliculas),
    },
    {
        path:"proponer-pelicula",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard, sinPropuestaPendienteGuard],
        loadComponent: ()=> import("./proponer-pelicula/proponer-pelicula").then(m=>m.ProponerPelicula),
    },
    {
        path:"mis-propuestas",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./mis-propuestas/mis-propuestas").then(m=>m.MisPropuestas),
    },
    {
        path:"resenia/:id",
        data:{rolesPermitidos: [RolUsuarioEnum.CLIENTE]},
        canActivate: [esRolUsuarioGuard],
        loadComponent: ()=> import("./resenia/resenia").then(m=>m.Resenia),
    },
]