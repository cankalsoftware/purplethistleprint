import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Database, KeyRound } from "lucide-react";
import { updatePasswordAction } from "@/app/auth/actions";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Choose New Password",
  description: "Set a new password for your Purple Thistle Print account.",
  path: "/reset-password",
  noIndex: true,
});

interface ResetPasswordPageProps {
  searchParams: Promise<{
    error?: string;
    reason?: string;
  }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const [params, authContext] = await Promise.all([
    searchParams,
    getCurrentAuthContext(),
  ]);

  const showSetupBanner =
    params.reason === "setup" || !publicEnv.isSupabaseConfigured;
  const hasSession = Boolean(authContext.user);

  return (
    <div className="min-h-screen bg-parchment px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <ThistleLogo />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Sign In
          </Link>
        </div>

        {showSetupBanner ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                Supabase credentials must be configured in{" "}
                <code>.env.local</code> before updating passwords.
              </p>
            </div>
          </div>
        ) : null}

        {params.error ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{params.error}</span>
          </div>
        ) : null}

        <div className="rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-xs">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <KeyRound className="h-3.5 w-3.5" />
              Set New Password
            </span>
            <h1 className="font-serif text-3xl font-semibold text-thistle-950">
              Choose a new password
            </h1>
            <p className="text-sm text-stone">
              Enter a secure password (minimum 8 characters) to complete your
              account recovery.
            </p>
          </div>

          {!hasSession ? (
            <div className="mt-6 space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p>
                No active password recovery session was detected. Please open
                the link from your password reset email, or request a fresh one.
              </p>
              <Link
                href="/forgot-password"
                className="inline-flex items-center justify-center rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
              >
                Request Password Reset Link
              </Link>
            </div>
          ) : (
            <form action={updatePasswordAction} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium text-ink"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-ink"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-thistle-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-thistle-950"
              >
                Save New Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
