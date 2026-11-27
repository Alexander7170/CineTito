import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode, provideAppInitializer, inject, ErrorHandler } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ManejadorDeErrores } from './shared/services/manejador-de-errores';
import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { AuthService } from './core/supabase/auth.service';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MAT_SELECT_CONFIG } from '@angular/material/select';
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    {provide:ErrorHandler, useClass:ManejadorDeErrores},
    provideRouter(routes), provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),registrationStrategy: 'registerWhenStable:30000'}),
    provideAppInitializer(()=>inject(AuthService).inicializarPagina()),
    {provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: {appearance: 'outline'}},
    // Todos los <mat-select> usan la lista desplegable con los colores de la app (ver .tito-form-panel en styles.scss)
    {provide: MAT_SELECT_CONFIG, useValue: {overlayPanelClass: 'tito-form-panel'}}
  ],
};
