import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../core/supabase/supabase.service';
import { ProductoCandyCreacion } from './dto/producto-candy-creacion.dto';
import { ProductoCandyModel } from './producto-candy.model';
import { ProductoCandyUpdate } from './dto/producto-candy-update.dto';
import { ProductoCandyUpdateActividad } from './dto/producto-candy-update-actividad.dto';
import { StorageService } from '../../core/supabase/storage.service';
import { RealtimeChannel } from '@supabase/supabase-js';

@Service()
export class ProductoCandyService {

    public readonly tableName = "productos_candy" 
    public readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    public readonly supabaseS = inject(SupabaseService).Supabase
    private readonly storageService = inject(StorageService);

    
    public async crear(nuevoProducto: ProductoCandyCreacion):Promise<void>{

        nuevoProducto.url_img = await this.storageService.subirFotoProducto(nuevoProducto.file);

        const {file, ...dataAEnviar} = nuevoProducto
        const {error} = await this.table.insert(dataAEnviar);
        
        if(error){
            throw new Error(error.message);
        }
        
        console.log("Producto creado con exito");

    }

    
    public async updateActividad(producto:ProductoCandyUpdateActividad, idProducto:string):Promise<void>{

        const {error} = await this.table.update(producto).eq("id",idProducto);

        if(error){
            throw new Error(error.message);
        }

    }

    public async update(camposAActualizar: ProductoCandyUpdate, idProducto:string, file:File|null, urlABorarr:string|null):Promise<void>{

        if(file){
            camposAActualizar.url_img = await this.storageService.subirFotoProducto(file);
            if(!urlABorarr){
                throw new Error("La url a borrar es null y no se puede borrar una url null del storage|")
            }
            await this.storageService.eliminarFotoProducto(urlABorarr);
        }
        const {error} = await this.table.update(camposAActualizar).eq("id",idProducto);

        if(error){
            throw new Error(error.message);
        }

    } 


    public async getAll():Promise<ProductoCandyModel[]>{

        const {data,error} = await this.table.select("*").order("nombre",{ascending:true});

        if(error){
            throw new Error(error.message);
        }

        return data

    }


    public async getAllDisponibles():Promise<ProductoCandyModel[]>{

        const {data,error} = await this.table.select("*").eq("activo",true).order("nombre",{ascending:true});

        if(error){
            throw new Error(error.message);
        }

        return data;

    }


    
    public async getPorID(id:string):Promise<ProductoCandyModel|null>{

        const {data,error} = await this.table.select("*").eq("id",id)

        if (error){
            if (error){
                throw new Error(error.message);
            }
        }

        return data[0]
    }


    public suscribirseACambios(callback: ()=>void){
        return this.supabaseS.channel('cambios-candy').on('postgres_changes',{ event: 'UPDATE', schema: 'public', table: this.tableName },
                () => callback()).on("postgres_changes",{event:"INSERT", schema:"public", table: this.tableName},
                () => callback()).subscribe();
    }

    public desuscribirseACambios(realTime: RealtimeChannel){
        this.supabaseS.removeChannel(realTime);
    }

}
