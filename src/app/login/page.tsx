import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Database, Lock } from "lucide-react";
import { signInAction } from "@/app/auth/actions";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { publicEnv } from "@/lib/env";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In",
  description:
    "Sign in to your Purple Thistle Print Member, Admin, or Super Admin portal.",
  path: "/login",
  noIndex: true,
});

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
    message?: string;
    next?: string;
    reason?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const showSetupBanner =
    params.reason === "setup" || !publicEnv.isSupabaseConfigured;

  return (
    <div className="min-h-screen bg-parchment px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <ThistleLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Storefront
          </Link>
        </div>

        {showSetupBanner ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="space-y-1.5">
                <p className="font-semibold">
                  Supabase Environment Setup Required for Login
                </p>
                <p>
                  Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
                  <code>.env.local</code>, then run{" "}
                  <code>supabase/migrations/001_initial_schema.sql</code>,{" "}
                  <code>supabase/migrations/002_proof_review_sync.sql</code>, and{" "}
                  <code>supabase/migrations/seed.sql</code> in your Supabase SQL Editor.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {params.error ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{params.error}</span>
          </div>
        ) : null}

        {params.message ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{params.message}</span>
          </div>
        ) : null}

        <div className="rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-xs">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <Lock className="h-3.5 w-3.5" />
              Secure Portal Access
            </span>
            <h1 className="font-serif text-3xl font-semibold text-thistle-950">
              Sign in to Purple Thistle Print
            </h1>
            <p className="text-sm text-stone">
              Families, funeral directors, store admins, and{" "}
              {publicEnv.superAdminName} super admins sign in here.
            </p>
          </div>

          <form action={signInAction} className="mt-6 space-y-4">
            {params.next ? (
              <input type="hidden" name="next" value={params.next} />
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-ink"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-ink"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-thistle-900 hover:underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <button
              type="submit"
              disabled={!publicEnv.isSupabaseConfigured}
              className="w-full rounded-xl bg-thistle-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-thistle-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 border-t border-thistle-900/10 pt-5 text-center text-sm text-stone">
            Need a client account to place or track an order?{" "}
            <Link
              href="/register"
              className="font-semibold text-thistle-900 hover:underline"
            >
              Create Member Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
