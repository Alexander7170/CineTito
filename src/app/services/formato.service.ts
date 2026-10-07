import { inject, Service } from '@angular/core';
import { SupabaseService } from './supabase/supabase.service';

@Service()
export class FormatoService {

    private readonly nombreTablaFormatos = "formatos";
    private readonly tablaFormatos = inject(SupabaseService).Supabase.from(this.nombreTablaFormatos);

}
