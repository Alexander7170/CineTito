import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { CuponesDeClientesModel, CuponesDeClientesVisualizacion, CuponesPrimeraCompraCreacion } from '../models/cupones-de-clientes.model';
import { TipoCuponesEnum } from '../enums/tipo-cupones.enum';

@Service()
export class CuponesDeClientesServices {

    private readonly tableName = "cupones_de_clientes"
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);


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


    public async getCuponesPorCliente(idCliente: string):Promise<CuponesDeClientesVisualizacion[]>{

        const {data, error} = await this.table.select("*, cupon:cupones(descuento)").eq("id_cliente",idCliente);

        if(error){
            throw new Error(error.message);
        }
        return data
    }


    // tipoCupon null: no eligio ninguno. El de primera compra se consume igual, lo haya usado o no
    public async aplicarCupon(id_cliente: string, tipoCupon: TipoCuponesEnum|null):Promise<void>{

        const cupones = await this.getCuponesPorCliente(id_cliente);
        if(tipoCupon && !cupones.some(c => c.tipo_cupon === tipoCupon && c.cantidad > 0)){
            throw new Error("El cliente no tiene ese cupon disponible");
        }

        for(const cupon of cupones){

            let cantidadNueva = cupon.cantidad;
            if(cupon.tipo_cupon === TipoCuponesEnum.PRIMERA_COMPRA){
                cantidadNueva = 0;
            }
            else if(cupon.tipo_cupon === tipoCupon){
                cantidadNueva = cupon.cantidad - 1;
            }

            if(cupon.cantidad === 0 || cantidadNueva === cupon.cantidad){
                continue;
            }

            // Update y no upsert: el cliente solo puede insertar su cupon de primera compra (RLS)
            const {error} = await this.table.update({cantidad: cantidadNueva})
                .eq("id_cliente", id_cliente)
                .eq("tipo_cupon", cupon.tipo_cupon);

            if(error){
                throw new Error(error.message);
            }
        }
    }


}
