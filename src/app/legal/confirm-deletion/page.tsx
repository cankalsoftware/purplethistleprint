import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ShieldAlert, Trash2 } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { confirmAccountDeletionAction } from "@/app/legal/confirm-deletion/actions";
import { getCurrentAuthContext } from "@/lib/auth/rbac";
import { getHomePageContent } from "@/lib/cms/queries";
import { hashToken, isFutureTimestamp } from "@/lib/legal/gdpr";
import { buildPageMetadata } from "@/lib/seo";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Confirm Account & Data Deletion",
  description:
    "Verify and complete permanent UK GDPR account and data erasure for Purple Thistle Print.",
  path: "/legal/confirm-deletion",
  noIndex: true,
});

interface ConfirmDeletionPageProps {
  searchParams: Promise<{
    token?: string;
    completed?: string;
    ref?: string;
    error?: string;
  }>;
}

export default async function ConfirmDeletionPage({
  searchParams,
}: ConfirmDeletionPageProps) {
  const [{ sections }, authContext, params] = await Promise.all([
    getHomePageContent(),
    getCurrentAuthContext(),
    searchParams,
  ]);

  let pendingRow: {
    reference_code: string;
    email_masked: string;
    token_expires_at: string;
  } | null = null;
  let tokenError: string | null = params.error ?? null;

  if (params.token && params.completed !== "1" && !tokenError) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      tokenError = "Server administration credentials are not configured.";
    } else {
      const tokenHash = hashToken(params.token);
      const { data } = await admin
        .from("account_deletion_requests")
        .select("reference_code, email_masked, status, token_expires_at")
        .eq("token_hash", tokenHash)
        .maybeSingle();

      if (!data) {
        tokenError =
          "This confirmation link is invalid or has already been used.";
      } else if (data.status !== "PENDING_EMAIL_CONFIRMATION") {
        tokenError = `This erasure request already has status: ${data.status}.`;
      } else if (!isFutureTimestamp(data.token_expires_at)) {
        tokenError =
          "This confirmation link has expired. Please request a fresh deletion link inside My Account -> Privacy & Data.";
      } else {
        pendingRow = {
          reference_code: data.reference_code,
          email_masked: data.email_masked,
          token_expires_at: data.token_expires_at,
        };
      }
    }
  } else if (!params.token && params.completed !== "1" && !tokenError) {
    tokenError = "No confirmation token was provided in this link.";
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        announcement={sections.announcement}
        profile={authContext.profile}
      />

      <main className="flex-1 py-14 sm:py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          {params.completed === "1" ? (
            <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm space-y-5">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  UK GDPR Article 17 Erasure Complete
                </span>
              </div>
              <h1 className="font-serif text-3xl font-semibold text-thistle-950">
                Your Account &amp; Data Have Been Erased
              </h1>
              <p className="text-sm leading-relaxed text-stone">
                Your Member profile, login credentials, stationery orders,
                uploaded family photographs, wording, PDF proofs, and messages
                have all been permanently deleted. A confirmation receipt email
                has been sent to you.
              </p>
              {params.ref ? (
                <div className="rounded-xl bg-parchment/70 p-4 text-xs text-ink">
                  <span className="block font-semibold text-thistle-950">
                    12-Month Compliance Reference Code
                  </span>
                  <code className="mt-1 inline-block font-mono text-sm font-bold text-thistle-900">
                    {params.ref}
                  </code>
                </div>
              ) : null}
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl bg-thistle-900 px-5 py-3 text-sm font-semibold text-white hover:bg-thistle-950"
              >
                Return to Home
              </Link>
            </div>
          ) : tokenError ? (
            <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm space-y-5">
              <div className="flex items-center gap-3 text-red-700">
                <AlertCircle className="h-7 w-7" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Deletion Link Unavailable
                </span>
              </div>
              <h1 className="font-serif text-2xl font-semibold text-thistle-950">
                Unable to Verify Erasure Request
              </h1>
              <p className="text-sm leading-relaxed text-stone">{tokenError}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/account/privacy"
                  className="rounded-xl bg-thistle-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
                >
                  Open Privacy &amp; Data Portal
                </Link>
                <Link
                  href="/"
                  className="rounded-xl border border-thistle-900/20 px-5 py-2.5 text-sm font-semibold text-thistle-950 hover:bg-thistle-50"
                >
                  Storefront
                </Link>
              </div>
            </div>
          ) : pendingRow && params.token ? (
            <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 text-red-700">
                <ShieldAlert className="h-7 w-7" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Final Confirmation Required
                </span>
              </div>
              <div className="space-y-2">
                <h1 className="font-serif text-3xl font-semibold text-thistle-950">
                  Confirm Permanent Account Deletion
                </h1>
                <p className="text-sm leading-relaxed text-stone">
                  Please confirm you wish to permanently erase all personal data
                  for account <strong>{pendingRow.email_masked}</strong>.
                </p>
              </div>

              <div className="rounded-xl bg-parchment/70 p-4 text-xs leading-relaxed text-ink space-y-1">
                <p>
                  <strong>Reference:</strong> {pendingRow.reference_code}
                </p>
                <p>
                  <strong>Link Expires:</strong>{" "}
                  {new Date(pendingRow.token_expires_at).toLocaleString("en-GB")}
                </p>
                <p>
                  <strong>Will be erased immediately:</strong> Login account,
                  profile, all orders, uploaded photographs, wording, PDF
                  proofs, and order messages.
                </p>
                <p>
                  <strong>Kept for 12 months:</strong> Minimal cryptographic
                  proof of this erasure (reference &amp; timestamp only) under
                  UK GDPR Article 5(2).
                </p>
              </div>

              <form action={confirmAccountDeletionAction} className="space-y-3">
                <input type="hidden" name="token" value={params.token} />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Confirm Permanent Account &amp; Data Deletion</span>
                </button>
              </form>

              <p className="text-center text-xs text-stone">
                Changed your mind? Simply close this page or{" "}
                <Link
                  href="/account/privacy"
                  className="font-semibold text-thistle-900 underline"
                >
                  cancel inside My Account
                </Link>
                .
              </p>
            </div>
          ) : null}
        </div>
      </main>

      <SiteFooter footerSection={sections.footer} />
    </div>
  );
}
