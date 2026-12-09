import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/env";

/**
 * Creates a request-scoped Supabase SSR client using Next.js 16 async cookies().
 * Returns null safely when Supabase environment variables are not yet configured.
 */
export async function createSupabaseServerClient() {
  if (!publicEnv.isSupabaseConfigured) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options: CookieOptions;
        }>
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where cookie mutation is ignored;
          // src/proxy.ts handles session cookie refreshes on navigation.
        }
      },
    },
  });
}
