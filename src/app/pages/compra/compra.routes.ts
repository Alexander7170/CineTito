import { Routes } from "@angular/router"

export const routes: Routes = [
    {
        path: "",
        redirectTo:"entradas",
        pathMatch:"full"
    },
    {
        path:"entradas",
        data: {paso: 1},
        loadComponent: ()=>import("./entradas/entradas").then(m=>m.Entradas)
    },
    {
        path:"butacas",
        data: {paso: 2},
        loadComponent: ()=>import("./butacas/butacas").then(m =>m.Butacas)
    },
    {
        path:"candy",
        data: {paso:3},
        loadComponent: ()=>import("./compra-candy/compra-candy").then(m=>m.CompraCandy)
    }
]
