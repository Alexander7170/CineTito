import { inject, Service } from '@angular/core';
import { SwPush } from '@angular/service-worker';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { NotificacionesNoDisponiblesError } from '../../core/errores-propios/notificaciones-no-disponibles.error';
import { environment } from '../../../environments/environment';

@Service()
export class SuscripcionPushService {

    private readonly tableName = "suscripciones_push";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly swPush = inject(SwPush);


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

}
