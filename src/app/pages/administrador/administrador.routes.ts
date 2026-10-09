import { Routes } from "@angular/router";

export const RUTAS_ADMINISTRADOR: Routes =[
    {
        path:"home",
        loadComponent:()=>import("./home/home").then(m=>m.Home)
    },
    {
        path: "peliculas",
        loadComponent: () => import("./peliculas/peliculas").then(m=>m.Peliculas),
        children: [
            {
                path: "crear",
                loadComponent: () => import("./peliculas/creacion-pelicula/creacion-pelicula").then(m=>m.CreacionPelicula),
            },
            {
                path: "",
                loadComponent: () => import("./peliculas/lista-pelicula/lista-pelicula").then(m=>m.ListaPelicula),
            },
            
        ]
    },
    {
        path: "funciones",
        loadComponent: () => import("./funciones/funciones").then(m=>m.Funciones)
    },
    {
        path: "candy",
        loadComponent: () => import("./gestion-candy/gestion-candy").then(m=>m.GestionCandy)
    }
] 