import { Routes } from "@angular/router";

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
        path: "mis-compras",
        loadComponent: () => import("./mis-compras/mis-compras").then(m => m.MisCompras)
    },
]