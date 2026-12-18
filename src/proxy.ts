import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getDefaultPortalPath, hasRequiredRole } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import type { UserRole } from "@/types/domain";

const GONE_EXACT_PATHS = new Set<string>(["/wp-login.php", "/xmlrpc.php"]);

const GONE_PREFIX_PATHS: readonly string[] = [
  "/wp-content",
  "/wp-includes",
  "/wp-admin",
  "/wp-json",
  "/ufaq",
  "/portfolio",
  "/services",
  "/shop",
  "/cart",
  "/sample-page",
];

function isGoneLegacyPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (GONE_EXACT_PATHS.has(normalized)) {
    return true;
  }
  return GONE_PREFIX_PATHS.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

function getRequiredRoleForPath(pathname: string): UserRole | null {
  if (pathname === "/super-admin" || pathname.startsWith("/super-admin/")) {
    return "SUPER_ADMIN";
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return "ADMIN";
  }
  if (pathname === "/account" || pathname.startsWith("/account/")) {
    return "MEMBER";
  }
  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isGoneLegacyPath(pathname)) {
    return new NextResponse("Gone", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  const requiredRole = getRequiredRoleForPath(pathname);

  if (!publicEnv.isSupabaseConfigured) {
    if (requiredRole) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("reason", "setup");
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  const hasSupabaseAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  // Skip Supabase network verification for unauthenticated public/crawler requests.
  if (!requiredRole && !hasSupabaseAuthCookie) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  try {
    const supabase = createServerClient(
      publicEnv.supabaseUrl,
      publicEnv.supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(
            cookiesToSet: Array<{
              name: string;
              value: string;
              options: CookieOptions;
            }>
          ) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (requiredRole && !user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (requiredRole && user && requiredRole !== "MEMBER") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      const userRole = (profile?.role as UserRole | undefined) ?? "MEMBER";

      if (!hasRequiredRole(userRole, requiredRole)) {
        const fallbackUrl = new URL(getDefaultPortalPath(userRole), request.url);
        return NextResponse.redirect(fallbackUrl);
      }
    }

    return response;
  } catch {
    if (requiredRole) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|txt|xml)$).*)",
  ],
};
