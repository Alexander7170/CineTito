import { Service } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
@Service()
export class SupabaseService {

    private supabase: SupabaseClient;

constructor() {
    this.supabase = createClient(environment.SUPABASE_URL, environment.SUPABASE_KEY);
    console.log(this.supabase);
};

public get Supabase(): SupabaseClient{
    return this.supabase;
}

public get Auth(){
    return this.supabase.auth;
}

public get Storage(){
    return this.supabase.storage;
}

}
