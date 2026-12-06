import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** Cliente do Supabase, ou null quando o app roda sem nuvem (modo local de testes). */
export const supabase: SupabaseClient | null = url && key && !new URLSearchParams(location.search).has('semnuvem')
  ? createClient(url, key, {
      auth: {
        // implicit: o link do e-mail funciona mesmo se abrir em outro navegador (ex.: Safari fora do app instalado)
        flowType: 'implicit',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'mana:auth',
      },
    })
  : null;

export const cloudAvailable = !!supabase;
