import { inject, Service } from '@angular/core';
import { CuponModel, CuponUpdateDescuento } from '../models/cupon.model';
import { TipoCuponesEnum } from '../enums/tipo-cupones.enum';
import { SupabaseService } from './supabase/supabase.service';

@Service()
export class CuponService {

    private readonly tableName = "cupones";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async getCupones():Promise<CuponModel[]>{

        const {data,error} = await this.table.select("*");

        if(error){
            throw new Error(error.message);
        }
        return data

    }

    public async updateDescuentoCupon(tipoCupon: TipoCuponesEnum, descuento:number):Promise<void>{

        const datosActualizar:CuponUpdateDescuento = {descuento} 

        const {error} = await this.table.update(datosActualizar).eq("tipo",tipoCupon);

        if(error){
            throw new Error(error.message);
        }
    }


    public async getCuponPorTipo(tipo:TipoCuponesEnum):Promise<CuponModel>{

        const {data,error} = await this.table.select("*").eq("tipo",tipo).single();

        if(error){
            throw new Error(error.message);
        }
        return data;

    }

}
