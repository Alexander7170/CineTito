import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { CuponesDeClientesModel, CuponesDeClientesVisualizacion, CuponesPrimeraCompraCreacion } from '../models/cupones-de-clientes.model';
import { TipoCuponesEnum } from '../enums/tipo-cupones.enum';

@Service()
export class CuponesDeClientesServices {

    private readonly tableName = "cupones_de_clientes"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);

    public async getCuponesPorCliente(idCliente: string):Promise<CuponesDeClientesVisualizacion[]>{

        const {data, error} = await this.table.select("*, cupon:cupones(descuento)").eq("id_cliente",idCliente);

        if(error){
            throw new Error(error.message);
        }
        return data
    }

    // Por defecto en supabase se genera la cantidad en 1 y el tipo Cupon "Primera compra"
    public async crearCuponPrimeraCompra(id_cliente:string):Promise<void>{

        const cuponAInsertar:CuponesPrimeraCompraCreacion = {id_cliente} 

        const {error} = await this.table.insert(cuponAInsertar)

        if(error){
            throw new Error(error.message);
        }
    }

    // Es acumulable: al que ya tiene el cupon se le suma 1, al que no se le crea con cantidad 1
    public async crearCuponMayorEdad(idsClientes: string[]):Promise<void>{

        const {data: cuponesExistentes, error: errorBusqueda} = await this.table.select("id_cliente, cantidad")
            .eq("tipo_cupon", TipoCuponesEnum.MAYOR_50_ANIOS)
            .in("id_cliente", idsClientes);

        if(errorBusqueda){
            throw new Error(errorBusqueda.message);
        }

        const cuponesAGuardar:CuponesDeClientesModel[] = idsClientes.map((id_cliente)=>{
            const cuponExistente = cuponesExistentes.find((cupon)=> cupon.id_cliente === id_cliente);
            return {
                id_cliente,
                tipo_cupon: TipoCuponesEnum.MAYOR_50_ANIOS,
                cantidad: cuponExistente ? cuponExistente.cantidad + 1 : 1
            }
        });

        // Por la PK (id_cliente, tipo_cupon), upsert inserta los que no existen y actualiza los que si
        const {error} = await this.table.upsert(cuponesAGuardar);

        if(error){
            throw new Error(error.message);
        }
    }


}
