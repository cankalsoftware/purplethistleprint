import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getDefaultPortalPath, hasRequiredRole } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import type { UserRole } from "@/types/domain";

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

  let response = NextResponse.next({ request });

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
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|txt|xml)$).*)",
  ],
};
