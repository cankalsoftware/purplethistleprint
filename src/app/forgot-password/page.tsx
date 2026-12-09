import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Database, Mail } from "lucide-react";
import { requestPasswordResetAction } from "@/app/auth/actions";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { publicEnv } from "@/lib/env";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Forgot Password",
  description:
    "Request a secure password reset link for your Purple Thistle Print account.",
  path: "/forgot-password",
  noIndex: true,
});

interface ForgotPasswordPageProps {
  searchParams: Promise<{
    sent?: string;
    error?: string;
    reason?: string;
  }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const showSetupBanner =
    params.reason === "setup" || !publicEnv.isSupabaseConfigured;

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
            Back to Sign In
          </Link>
        </div>

        {showSetupBanner ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                Supabase credentials must be configured in{" "}
                <code>.env.local</code> before password reset emails can be sent.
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

        {params.sent === "1" ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              If an account exists for that email address, we have sent a
              password reset link. Please check your inbox and spam folder.
            </span>
          </div>
        ) : null}

        <div className="rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-xs">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <Mail className="h-3.5 w-3.5" />
              Password Recovery
            </span>
            <h1 className="font-serif text-3xl font-semibold text-thistle-950">
              Reset your password
            </h1>
            <p className="text-sm text-stone">
              Enter the email address for your family, funeral director, or
              staff account and we will send a secure reset link.
            </p>
          </div>

          <form action={requestPasswordResetAction} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reset-email"
                className="block text-sm font-medium text-ink"
              >
                Email address
              </label>
              <input
                id="reset-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <button
              type="submit"
              disabled={!publicEnv.isSupabaseConfigured}
              className="w-full rounded-xl bg-thistle-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-thistle-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Send Password Reset Link
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
