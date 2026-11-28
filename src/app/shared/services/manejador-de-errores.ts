import { ErrorHandler, inject, Injector, Service } from '@angular/core';
import { Router } from '@angular/router';

@Service()
export class ManejadorDeErrores implements ErrorHandler{
    private injector = inject(Injector);

    handleError(error: unknown): void {

        console.error(new Date().toLocaleString(), error);
        const router = this.injector.get(Router);
        router.navigateByUrl("/error");
    }

}
