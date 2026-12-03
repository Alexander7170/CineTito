import { Routes } from "@angular/router";

export const RUTAS_GESTOR: Routes = [
    {
        path: "usuarios",
        loadComponent: ()=>import("./usuarios/usuarios").then(m=>m.Usuarios)
    },
    {
        path: "roles",
        children: [
            {
                path: "",
                loadComponent: ()=>import("./roles/roles").then(m=>m.Roles)
            },
            {
                path: "creacion",
                loadComponent: ()=>import("./roles/creacion-rol/creacion-rol").then(m=>m.CreacionRol)
            }
        ]
    }
]
