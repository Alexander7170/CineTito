import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { environment } from '../../../environments/environment';
@Service()
export class StorageService {
    private storage = inject(SupabaseService).Supabase.storage;
    
async subirPosterPelicula(file: File): Promise<string | undefined> {
    const ruta = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    const {data, error } = await this.storage.from('poster_pelicula').upload(ruta, file);

    if (error) {
        console.error(error.message);
        return undefined;
    }
    if(!data){
        console.error(`Data es null File = ${file}`);
    }
    console.log("Imagen subida correctamente");
    return `${environment.SUPABASE_URL}/storage/v1/object/public/${data.fullPath}`;
}

}