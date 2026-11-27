import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { environment } from '../../../environments/environment';
@Service()
export class StorageService {
    
    private storage = inject(SupabaseService).Supabase.storage;
    

    async subirPosterPelicula(file: File): Promise<string> {

        const ruta = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
        const {data, error } = await this.storage.from('poster_pelicula').upload(ruta, file);

        if (error) {
            throw new Error(error.message);
        }
        if(!data){
            throw new Error("data es null");
        }
        console.log("Imagen subida correctamente");
        return `${environment.SUPABASE_URL}/storage/v1/object/public/${data.fullPath}`;
    }

    public async eliminarPosterPelicula(urlImg: string):Promise<void>{

        const ruta = urlImg.split('/poster_pelicula/')[1];
        const { error } = await this.storage.from('poster_pelicula').remove([ruta]);

        if(error){
            throw new Error(error.message);
        }
    }

    public async subirFotoProducto(file:File):Promise<string>{
    
        const ruta = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
        const {data,error} = await this.storage.from("img_productos").upload(ruta,file);

        if(error){
            throw new Error(error.message);
        }

        if(!data){
            throw new Error("Data es null");
        }
        console.log("Imagen subida correctamente");
        return `${environment.SUPABASE_URL}/storage/v1/object/public/${data.fullPath}`;

    }

    public async eliminarFotoProducto(urlImg: string):Promise<void>{

        const ruta = urlImg.split('/img_productos/')[1];
        const { error } = await this.storage.from('img_productos').remove([ruta]);

        if(error){
            throw new Error(error.message);
        }

    }


}