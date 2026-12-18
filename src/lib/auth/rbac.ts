import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserProfile, UserRole } from "@/types/domain";

export const ROLE_RANK: Record<UserRole, number> = {
  MEMBER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
};

export function hasRequiredRole(
  role: UserRole | null | undefined,
  required: UserRole
): boolean {
  if (!role) return false;
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

export function getDefaultPortalPath(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/super-admin";
    case "ADMIN":
      return publicEnv.adminUrl.startsWith("/") ? publicEnv.adminUrl : "/admin";
    case "MEMBER":
    default:
      return "/account";
  }
}

export function formatRoleLabel(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return `Super Admin (${publicEnv.superAdminName})`;
    case "ADMIN":
      return "Store Admin";
    case "MEMBER":
    default:
      return "Member";
  }
}

export interface AuthContext {
  isSupabaseConfigured: boolean;
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
}

/**
 * Loads the current authenticated user and their profiles row safely.
 */
export async function getCurrentAuthContext(): Promise<AuthContext> {
  if (!publicEnv.isSupabaseConfigured) {
    return {
      isSupabaseConfigured: false,
      user: null,
      profile: null,
    };
  }

  try {
    const cookieStore = await cookies();
    const hasAuthCookie = cookieStore
      .getAll()
      .some((cookie) => cookie.name.startsWith("sb-"));

    if (!hasAuthCookie) {
      return {
        isSupabaseConfigured: true,
        user: null,
        profile: null,
      };
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        isSupabaseConfigured: false,
        user: null,
        profile: null,
      };
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        isSupabaseConfigured: true,
        user: null,
        profile: null,
      };
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("id, email, full_name, phone, company_name, role, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    const fallbackProfile: UserProfile = {
      id: user.id,
      email: user.email ?? "",
      full_name:
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null,
      phone:
        typeof user.user_metadata?.phone === "string"
          ? user.user_metadata.phone
          : null,
      company_name:
        typeof user.user_metadata?.company_name === "string"
          ? user.user_metadata.company_name
          : null,
      role: "MEMBER",
      created_at: user.created_at ?? new Date().toISOString(),
      updated_at: user.updated_at ?? new Date().toISOString(),
    };

    return {
      isSupabaseConfigured: true,
      user: { id: user.id, email: user.email ?? "" },
      profile: (profileData as UserProfile | null) ?? fallbackProfile,
    };
  } catch {
    return {
      isSupabaseConfigured: true,
      user: null,
      profile: null,
    };
  }
}

/**
 * Server-side RBAC guard for protected portal layouts, pages, and actions.
 */
export async function requireRole(
  requiredRole: UserRole,
  nextPath?: string
): Promise<{ user: { id: string; email: string }; profile: UserProfile }> {
  const ctx = await getCurrentAuthContext();

  if (!ctx.isSupabaseConfigured) {
    const target = nextPath
      ? `/login?reason=setup&next=${encodeURIComponent(nextPath)}`
      : "/login?reason=setup";
    redirect(target);
  }

  if (!ctx.user || !ctx.profile) {
    const target = nextPath
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";
    redirect(target);
  }

  if (!hasRequiredRole(ctx.profile.role, requiredRole)) {
    redirect(getDefaultPortalPath(ctx.profile.role));
  }

  return {
    user: ctx.user,
    profile: ctx.profile,
  };
}
