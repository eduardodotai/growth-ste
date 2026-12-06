import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/* O link do e-mail que abriu o app, lido antes de o cliente limpar o endereço:
   troca de senha (o app vai direto para "Crie uma senha nova") ou link vencido/já usado. */
const hash = new URLSearchParams(location.hash.slice(1));
export const arrivedFrom = {
  recovery: hash.get('type') === 'recovery' && hash.has('access_token'),
  linkError: (hash.get('error_code') || hash.get('error') || null) as string | null,
};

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
