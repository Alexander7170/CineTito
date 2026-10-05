import { Service } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
@Service()
export class SupabaseService {

    private supabase: SupabaseClient;

constructor() {
    this.supabase = createClient(environment.SUPABASE_URL, environment.SUPABASE_KEY);
    console.log(this.supabase);
};

public get Supabase(): SupabaseClient{
    return this.supabase;
};

public get tablaUsuarios(){
    return this.supabase.from("usuarios");
};

public get tablaPeliculas(){
    return this.supabase.from("peliculas");
};
public get tablaPeliculaGenero(){
    return this.supabase.from("pelicula_generos");
};
public get tablaPeliculaFormato(){
    return this.supabase.from("pelicula_formatos");
};
public get tablePeliculaIdiomas(){
    return this.supabase.from("peliculas_idiomas");
};
public getFormatos(){
    return this.supabase.from("formatos");
};

}
