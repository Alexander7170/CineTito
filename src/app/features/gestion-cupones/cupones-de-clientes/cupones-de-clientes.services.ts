import { inject, Service } from '@angular/core';
import { SupabaseService } from '../../../core/supabase/supabase.service';
import { CuponesDeClientesModel } from './cupones-de-clientes.model';
import { CuponesDeClientesVisualizacion } from './dto/cupones-de-clientes-visualizacion.dto';
import { CuponesPrimeraCompraCreacion } from './dto/cupones-primera-compra-creacion.dto';
import { TipoCuponesEnum } from '../cupon/tipo-cupones.enum';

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

            if(cupon.tipo_cupon === TipoCuponesEnum.PRIMERA_COMPRA && tipoCupon != TipoCuponesEnum.PRIMERA_COMPRA){
                await this.eliminar(id_cliente, cupon.tipo_cupon);
            }
            else if(cupon.tipo_cupon === tipoCupon && cupon.cantidad === 1){
                await this.eliminar(id_cliente,tipoCupon);
            }
            else if(cupon.tipo_cupon === tipoCupon && cupon.cantidad > 1){
                await this.updateCantidaCupon(id_cliente, cupon.tipo_cupon, cupon.cantidad - 1);
            }
        }
    }

    public async updateCantidaCupon(id_cliente: string, tipoCupon:TipoCuponesEnum, cantidad:number):Promise<void>{

        const {error} = await this.table.update({cantidad}).eq("id_cliente",id_cliente).eq("tipo_cupon",tipoCupon);

        if(error){
            throw new Error(error.message);
        }

    }

    public async eliminar(id_cliente:string, tipoCupon:TipoCuponesEnum):Promise<void>{
    
        const {error} = await this.table.delete().eq("id_cliente",id_cliente).eq("tipo_cupon",tipoCupon);
        
        if(error){
            throw new Error(error.message);
        }

    }


}
