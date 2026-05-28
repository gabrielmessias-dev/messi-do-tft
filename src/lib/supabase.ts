import { createClient } from '@supabase/supabase-js';

// Pegamos as chaves do nosso arquivo .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Pegamos a nossa chave mestre que você colocou no .env.local
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Criamos a instância do cliente para exportar e usar na aplicação
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Cliente Admin para o Back-end (ignora o RLS e tem poder total)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);