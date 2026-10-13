import { Service } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
@Service()
export class SupabaseService {

    private supabase: SupabaseClient;

    constructor() {
        this.supabase = createClient(environment.SUPABASE_URL, environment.SUPABASE_KEY);
    };

    public get Supabase(): SupabaseClient{
        return this.supabase;
    };
}
