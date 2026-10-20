import { Service, inject } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';
import { FuncionButacaModel } from '../models/funcion-butaca.model';
import { ButacaService } from './butaca.service';
import { EstadoButacaEnum } from '../enums/estado-butaca.enum';

@Service()
export class FuncionButacaService {

    private readonly tableName = "funcion_butacas";
    private readonly table = inject(SupabaseService).Supabase.from(this.tableName);
    private readonly butacaService = inject(ButacaService);

    public async crear(idFuncion: string):Promise<void>{
        
        const butacas = await this.butacaService.selectAllButacas();

        const funcionesButacas:FuncionButacaModel[] = butacas.map((b)=>{
            return {
                    id_butaca: b.id,
                    id_funcion: idFuncion,
                    estado: EstadoButacaEnum.DISPONIBLE
                    }
        })

        const {error} = await this.table.insert(funcionesButacas);
        
        if(error){
            throw new Error(error.message);
        }

        console.log("Las butacas de las funciones fueron creadas  ");
    }

    public async crearFunciones(idFunciones: string[]):Promise<void>{

        const butacas = await this.butacaService.selectAllButacas();

        const funcionesButacas: FuncionButacaModel[] = butacas.flatMap((b) =>
            idFunciones.map((id) => ({
                id_butaca: b.id,
                id_funcion: id,
                estado: EstadoButacaEnum.DISPONIBLE,
            }))
        );

        const {error} = await this.table.insert(funcionesButacas);
        
        if(error){
            throw new Error(error.message);
        }

        console.log("Las butacas de las funciones fueron creadas  ");

    }
}
