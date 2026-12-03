import { inject, Service } from '@angular/core';
import { SwPush } from '@angular/service-worker';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { NotificacionesNoDisponiblesError } from '../../core/errores-propios/notificaciones-no-disponibles.error';
import { environment } from '../../../environments/environment';

@Service()
export class SuscripcionPushService {

    private readonly tableName = "suscripciones_push";
    private readonly supabase = inject(SupabaseService).Supabase;
    private readonly table = this.supabase.from(this.tableName);
    private readonly swPush = inject(SwPush);


    public async enviarAvisosDeVenta(idsPeliculas: string[]): Promise<{peliculas: number, enviados: number, fallidos: number}> {

        const { data, error } = await this.supabase.functions.invoke("avisar-peliculas-a-la-venta", {
            body: { idsPeliculas }
        });

        if(error) throw new Error(error.message);

        return data;
    }


    public async avisarFuncionCancelada(idFuncion: string, idsClientes: string[]): Promise<{enviados: number, fallidos: number}> {

        const { data, error } = await this.supabase.functions.invoke("avisar-funcion-cancelada", {
            body: { idFuncion, idsClientes }
        });

        if(error) throw new Error(error.message);

        return data;
    }


    public async registrarDispositivo(idCliente: string): Promise<void> {

        if(!this.swPush.isEnabled) throw new NotificacionesNoDisponiblesError();

        const suscripcion = await this.swPush.requestSubscription({ serverPublicKey: environment.VAPID });
        const { endpoint, keys } = suscripcion.toJSON();

        const { error } = await this.table.upsert(
            { id_cliente: idCliente, endpoint, p256dh: keys!['p256dh'], auth: keys!['auth'] },
            { onConflict: 'endpoint', ignoreDuplicates: true }
        );

        if(error) throw new Error(error.message);
    }

    public async registrarDispositivoSiHayPermiso(idCliente: string): Promise<void> {

        if(!this.swPush.isEnabled || Notification.permission !== "granted") return;

        await this.registrarDispositivo(idCliente);
    }

    public async desregistrarDispositivo(): Promise<void> {

        if(!this.swPush.isEnabled) return;

        const registro = await navigator.serviceWorker.getRegistration();
        const suscripcion = await registro?.pushManager.getSubscription();
        if(!suscripcion) return;

        const { error } = await this.table.delete().eq("endpoint", suscripcion.endpoint);

        if(error) throw new Error(error.message);

        await suscripcion.unsubscribe();
    }

}
