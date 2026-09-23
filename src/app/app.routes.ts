import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: "sala",
        loadComponent: () => import("./pages/sala/sala").then(m => m.Sala)
    },
    {
        path:"login",
        loadComponent: () => import("./components/login/login").then(m=>m.Login)
    }
];
