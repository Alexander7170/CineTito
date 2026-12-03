import { Routes } from "@angular/router";
import { tieneZonaGuard } from "../../core/guards/tiene-zona-guard";
import { ZonasEnum } from "../../features/roles-usuarios/zonas.enum";

export const RUTAS_ADMINISTRADOR: Routes =[

    {
        path:"home",
        loadComponent:()=>import("./home/home").then(m=>m.Home)
    },
    {
        path:"estadisticas",
        data:{zona: ZonasEnum.ZONA_ESTADISTICAS},
        canActivate:[tieneZonaGuard],
        loadComponent:()=>import("./estadisticas/estadisticas").then(m=>m.Estadisticas)
    },

    {
        path: "peliculas",
        data:{zona: ZonasEnum.ZONA_PELICULAS},
        canActivate:[tieneZonaGuard],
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
                loadComponent: () => import("./peliculas/modificacion-pelicula/modificacion-pelicula").then(m=>m.ModificacionPelicula),
            },
        ]
    },

    {
        path:"funciones",
        data:{zona: ZonasEnum.ZONA_FUNCIONES},
        canActivate:[tieneZonaGuard],
        children: [
            {
                path:"",
                loadComponent: () => import("./funciones/funciones").then(m=>m.Funciones)
            },
            {
                path:"creacion",
                loadComponent: ()=>import("./funciones/creacion-funcion/creacion-funcion").then(m=>m.CreacionFuncion)
            }

        ]
    },

    {
        path: "valores-formatos",
        data:{zona: ZonasEnum.ZONA_FORMATOS},
        canActivate:[tieneZonaGuard],
        children: [
            {
                path:"",
                loadComponent:()=>import("./valores-formatos/valores-formatos").then(m=>m.ValoresFormatos),
            },

            {
                path:"modificacion/:formato",
                loadComponent: ()=> import("./valores-formatos/modificacion-formatos/modificacion-formatos").then(m=>m.ModificacionFormatos)
            },
            {
                path:"modificacion-recargo-vip",
                loadComponent: ()=> import("./valores-formatos/modificacion-recargo-vip/modificacion-recargo-vip").then(m=>m.ModificacionRecargoVip)
            },
            {
                path:"modificacion-cupon/:cupon",
                loadComponent: ()=> import("./valores-formatos/modificacion-cupon/modificacion-cupon").then(m=>m.ModificacionCupon)
            }
        ]
    },
    {
        path:"candy",
        data:{zona: ZonasEnum.ZONA_CANDY},
        canActivate:[tieneZonaGuard],
        children: [
            {
                path:"",
                loadComponent: ()=>import("./candy/candy").then(m=>m.Candy),
            },
            {
                path:"creacion",
                loadComponent: ()=>import("./candy/form-producto-candy/form-producto-candy").then(m=>m.FormProductoCandy)
            },
            {
                path:"modificacion/:id",
                loadComponent: ()=>import("./candy/form-producto-candy/form-producto-candy").then(m=>m.FormProductoCandy)
            }

        ]
    },
    {
        path:"propuestas",
        data:{zona: ZonasEnum.ZONA_PELICULAS},
        canActivate:[tieneZonaGuard],
        loadComponent: ()=>import("./propuestas/propuestas").then(m=>m.Propuestas),
    },
    {
        path:"panel-log",
        data:{zona: ZonasEnum.ZONA_PANEL_LOG},
        canActivate:[tieneZonaGuard],
        loadComponent: ()=>import("./panel-log/panel-log").then(m=>m.PanelLog),
    },
    {
        path: "informes",
        data:{zona: ZonasEnum.ZONA_INFORMES},
        canActivate:[tieneZonaGuard],
        loadComponent: ()=>import("./informes/informes").then(m=>m.Informes)
    },
    {
        path:"combos",
        data:{zona: ZonasEnum.ZONA_COMBOS},
        canActivate:[tieneZonaGuard],
        children: [
            {
                path:"",
                loadComponent: ()=>import("./combos-lista/combos-lista").then(m=>m.CombosLista)
            },
            {
                path:"modificacion/:id",
                loadComponent: ()=>import("./combos-lista/modificar-combo/modificar-combo").then(m=>m.ModificarCombo)
            }
        ]
    }


]
