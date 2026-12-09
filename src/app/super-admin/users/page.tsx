import Link from "next/link";
import { AlertCircle, CheckCircle2, ShieldAlert, Users } from "lucide-react";
import { updateUserRoleAction } from "@/app/super-admin/actions";
import { formatRoleLabel, requireRole } from "@/lib/auth/rbac";
import { getSuperAdminUsers } from "@/lib/super-admin/queries";
import type { UserRole } from "@/types/domain";

interface SuperAdminUsersPageProps {
  searchParams: Promise<{ role?: string; saved?: string; error?: string }>;
}

const ROLES: ReadonlyArray<UserRole> = ["MEMBER", "ADMIN", "SUPER_ADMIN"];

export default async function SuperAdminUsersPage({
  searchParams,
}: SuperAdminUsersPageProps) {
  const [{ user }, params] = await Promise.all([
    requireRole("SUPER_ADMIN", "/super-admin/users"),
    searchParams,
  ]);

  const roleFilter = ROLES.includes(params.role as UserRole)
    ? (params.role as UserRole)
    : undefined;

  const users = await getSuperAdminUsers(roleFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/super-admin/users"
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !roleFilter
                ? "bg-thistle-900 text-white"
                : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
            }`}
          >
            All Accounts
          </Link>
          {ROLES.map((role) => (
            <Link
              key={role}
              href={`/super-admin/users?role=${role}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                roleFilter === role
                  ? "bg-thistle-900 text-white"
                  : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
              }`}
            >
              {role}
            </Link>
          ))}
        </div>
      </div>

      {params.saved === "role" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>User role updated and recorded in audit logs.</span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      <div className="flex items-start gap-2.5 rounded-xl border border-thistle-700/20 bg-thistle-50 p-4 text-xs text-thistle-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-thistle-700" />
        <span>
          Only <strong>SUPER_ADMIN</strong> accounts can modify user roles
          (enforced both in server actions and PostgreSQL{" "}
          <code>prevent_non_super_admin_role_change()</code> trigger). Demoting
          the last remaining Super Admin is blocked to prevent lockout.
        </span>
      </div>

      {users.length === 0 ? (
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-10 text-center space-y-2">
          <Users className="mx-auto h-8 w-8 text-thistle-700" />
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            No user profiles found
          </h2>
          <p className="text-sm text-stone">
            Accounts registered via <code>/register</code> or created in
            Supabase Auth will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((profile) => {
            const isSelf = profile.id === user.id;
            return (
              <div
                key={profile.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-xl font-semibold text-thistle-950">
                      {profile.full_name || profile.email}
                    </h2>
                    <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                      {formatRoleLabel(profile.role)}
                    </span>
                    {isSelf ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
                        You
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-stone">
                    {profile.email}
                    {profile.company_name ? ` · ${profile.company_name}` : ""}
                    {profile.phone ? ` · ${profile.phone}` : ""}
                  </p>
                </div>

                <form
                  action={updateUserRoleAction}
                  className="flex items-center gap-2.5"
                >
                  <input type="hidden" name="targetUserId" value={profile.id} />
                  <select
                    name="role"
                    defaultValue={profile.role}
                    aria-label={`Role for ${profile.email}`}
                    className="rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs font-medium text-ink outline-none focus:border-thistle-700"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-thistle-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                  >
                    Update Role
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
