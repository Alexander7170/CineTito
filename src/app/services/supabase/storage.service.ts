import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { environment } from '../../../environments/environment';
@Service()
export class StorageService {
    private storage = inject(SupabaseService).Supabase.storage;
    
async subirPosterPelicula(file: File): Promise<string | null> {
    const ruta = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    const {data, error } = await this.storage.from('poster_peliculas').upload(ruta, file);

    if (error) {
        console.error(error.message);
        return null;
    }
    return `${environment.SUPABASE_URL}/storage/v1/object/public/${data.fullPath}`;
}

}