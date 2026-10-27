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
        path:"pelicula/:id",
        loadComponent: () => import("./precompra/precompra").then(m =>m.Precompra)
    },
    {
        path:"compra/:id",
        loadComponent: () => import("./ver-compra/ver-compra").then(m =>m.VerCompra)
    }
]