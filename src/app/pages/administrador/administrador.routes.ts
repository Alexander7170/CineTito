import { Routes } from "@angular/router";

export const RUTAS_ADMINISTRADOR: Routes =[
    {
        path:"home",
        loadComponent:()=>import("./home/home").then(m=>m.Home)
    },
    {
        path: "peliculas",
        children:[
            {
                path: "",
                loadComponent: () => import("./peliculas/peliculas").then(m=>m.Peliculas),
            },
            {
                path: "creacion",
                loadComponent: () => import("./peliculas/creacion-pelicula/creacion-pelicula").then(m=>m.CreacionPelicula),
            },
            {
                path:"modificacion/:id",
                loadComponent:()=> import("./peliculas/modificacion-pelicula/modificacion-pelicula").then(m=>m.ModificacionPelicula)
            },
            {
                path: "funciones/:id",
                loadComponent: () => import("./peliculas/funciones/funciones").then(m=>m.Funciones)
            },
        ]
        
    },

    {
        path: "valores-formatos",
        loadComponent:()=>import("./valores-formatos/valores-formatos").then(m=>m.ValoresFormatos)
    },
    
    {
        path: "candy",
        loadComponent: () => import("./gestion-candy/gestion-candy").then(m=>m.GestionCandy)
    }
] 