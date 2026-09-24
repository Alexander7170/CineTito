import { Routes } from '@angular/router';
import { tipoLoginGuard } from './guards/tipo-login-guard';
export const routes: Routes = [
    {
        path: "sala",
        loadComponent: () => import("./pages/sala/sala").then(m => m.Sala)
    },
    {
        path:"login",
        loadComponent: () => import("./components/form-login/form-login").then(m=>m.FormLogin)
    },
    {
        path:"admin",
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/admin/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"empleado",
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/empleado/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"cliente",
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/cliente/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path:"anonimo",
        canActivate:[tipoLoginGuard],
        children:[
            {
                path:"home",
                loadComponent:()=>import("./pages/anonimo/home/home").then(m=>m.Home)
            }
        ]
    },
    {
        path: "**",
        redirectTo:"anonimo/home"
    }
];
