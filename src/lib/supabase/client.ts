import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "@/lib/env";

/**
 * Creates a browser Supabase client when credentials are configured,
 * or returns null so local storefront previews remain functional.
 */
export function createSupabaseBrowserClient() {
  if (!publicEnv.isSupabaseConfigured) {
    return null;
  }

  return createBrowserClient(
    publicEnv.supabaseUrl,
    publicEnv.supabaseAnonKey
  );
}
