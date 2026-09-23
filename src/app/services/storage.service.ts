import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { environment } from '../../environments/environment';
@Service()
export class StorageService {
    private storage = inject(SupabaseService).Storage
    
async subirArchivo(file: File): Promise<string | null> {
    // El date.now puede producir que se creen imagenes con el mismo nombre y se sobreescriban
    const ruta = `perfil/${Date.now()}.${file.type.split('/')[1]}`;

    const { data, error } = await this.storage.from('imagenes').upload(ruta, file);

    if (!error) {
        // https://xiklpphcyvewicfdjoof.supabase.co/storage/v1/object/public/imagenes/perfil/01.png
    return `ruta`;
    }
    return null;
}
}