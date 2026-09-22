import { Routes } from '@angular/router';

export const routes: Routes = [{

    path: "",
    loadComponent: () => import("./pages/sala/sala").then(m => m.Sala)
}];
