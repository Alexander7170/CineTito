import { Routes } from "@angular/router"

export const routes: Routes = [
    {
        path: "",
        redirectTo:"butacas",
        pathMatch:"full"
    },
    {
        path:"butacas",
        loadComponent: ()=>import("./butacas/butacas").then(m =>m.Butacas)
    },
    {
        path:"candy",
        loadComponent: ()=>import("./compra-candy/compra-candy").then(m=>m.CompraCandy)
    },
    {
        path:"pago",
        loadComponent: ()=>import("./pago/pago").then(m=>m.Pago)
    }
]
