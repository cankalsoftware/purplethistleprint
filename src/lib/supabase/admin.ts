import { createClient } from "@supabase/supabase-js";
import { getServerEnv, publicEnv } from "@/lib/env";

/**
 * Server-only Supabase client using the service role key for verified webhook
 * handlers and cross-table administrative syncs. Returns null when unconfigured.
 */
export function createSupabaseAdminClient() {
  const { supabaseServiceRoleKey } = getServerEnv();
  if (!publicEnv.supabaseUrl || !supabaseServiceRoleKey) {
    return null;
  }

  return createClient(publicEnv.supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
