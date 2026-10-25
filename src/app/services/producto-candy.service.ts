import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { ProductoCandyCreacion } from '../models/producto-candy.model';
import { StorageService } from './supabase/storage.service';

@Service()
export class ProductoCandyService {

    public readonly tableName = "productos_candy" 
    public readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly storageService = inject(StorageService)

    public async crear(nuevoProducto: ProductoCandyCreacion):Promise<void>{

        nuevoProducto.url_img = await this.storageService.subirFotoProducto(nuevoProducto.file);
        const {file, ...dataAEnviar} = nuevoProducto
        const {error} = await this.table.insert(dataAEnviar);
        if(error){
            throw new Error(error.message);
        }
        console.log("Producto creado con exito");

    }

}
