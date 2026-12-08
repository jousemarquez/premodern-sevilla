import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv, getServiceRoleKey } from "@/lib/env";

/**
 * Cliente con service role: OMITE RLS. Solo para código de servidor que ya haya comprobado
 * el rol del usuario con `can()`. `server-only` impide importarlo desde el cliente.
 */
export function createAdminClient() {
  const env = getPublicSupabaseEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, getServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
