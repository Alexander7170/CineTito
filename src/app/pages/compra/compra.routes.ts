import { Routes } from "@angular/router"

export const routes: Routes = [
    {
        path: "",
        redirectTo:"butacas",
        pathMatch:"full"
    },
    {
        path:"butacas",
        data: {paso: 1},
        loadComponent: ()=>import("./butacas/butacas").then(m =>m.Butacas)
    }
]