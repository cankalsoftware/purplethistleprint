import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Database, UserPlus } from "lucide-react";
import { signUpAction } from "@/app/auth/actions";
import { ThistleLogo } from "@/components/brand/ThistleLogo";
import { publicEnv } from "@/lib/env";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Create Member Account",
  description:
    "Register a client or funeral director account with Purple Thistle Print in Glasgow.",
  path: "/register",
  noIndex: true,
});

interface RegisterPageProps {
  searchParams: Promise<{
    error?: string;
    reason?: string;
  }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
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
              <div className="space-y-1">
                <p className="font-semibold">Supabase Setup Pending</p>
                <p>
                  Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                  <code>.env.local</code> and run the SQL migration & seed files
                  to enable Member registration.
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

        <div className="rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-xs">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <UserPlus className="h-3.5 w-3.5" />
              Client & Trade Registration
            </span>
            <h1 className="font-serif text-3xl font-semibold text-thistle-950">
              Create your Member Account
            </h1>
            <p className="text-sm text-stone">
              Upload photos and wording, review PDF proofs, track printing
              progress, and message our Glasgow studio.
            </p>
          </div>

          <form action={signUpAction} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-ink"
              >
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                placeholder="e.g. Margaret Kerr"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-ink"
                >
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="0141..."
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="companyName"
                  className="block text-sm font-medium text-ink"
                >
                  Funeral Director (optional)
                </label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  placeholder="Firm name if trade"
                  className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-ink"
              >
                Password (min. 8 characters)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Create a secure password"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-thistle-900/15 bg-parchment/50 p-4 text-xs leading-relaxed text-ink">
              <p className="font-semibold uppercase tracking-wider text-thistle-800">
                Data Protection &amp; Print Permissions (UK GDPR)
              </p>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  id="acceptTermsPrivacy"
                  name="acceptTermsPrivacy"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-thistle-900/30 text-thistle-900 focus:ring-thistle-700"
                />
                <span>
                  I accept the{" "}
                  <Link
                    href="/legal/terms"
                    target="_blank"
                    className="font-semibold text-thistle-900 underline"
                  >
                    Terms &amp; Conditions
                  </Link>
                  ,{" "}
                  <Link
                    href="/legal/acceptable-use"
                    target="_blank"
                    className="font-semibold text-thistle-900 underline"
                  >
                    Acceptable Use Policy
                  </Link>
                  , and{" "}
                  <Link
                    href="/legal/privacy"
                    target="_blank"
                    className="font-semibold text-thistle-900 underline"
                  >
                    Privacy Policy
                  </Link>{" "}
                  (including{" "}
                  <Link
                    href="/legal/data-retention"
                    target="_blank"
                    className="font-semibold text-thistle-900 underline"
                  >
                    6-month data retention
                  </Link>{" "}
                  and 12-month proof logs).
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  id="acceptPhotoCommsConsent"
                  name="acceptPhotoCommsConsent"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-thistle-900/30 text-thistle-900 focus:ring-thistle-700"
                />
                <span>
                  I explicitly consent to Purple Thistle Print using my contact
                  details, studio communications, and any family photographs or
                  tributes I upload solely to design, proof, print, and deliver
                  my stationery.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!publicEnv.isSupabaseConfigured}
              className="w-full rounded-xl bg-thistle-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-thistle-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Create Account
            </button>
          </form>

          <div className="mt-6 border-t border-thistle-900/10 pt-5 text-center text-sm text-stone">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-thistle-900 hover:underline"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
