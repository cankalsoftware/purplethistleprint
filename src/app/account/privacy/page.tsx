import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  MailCheck,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  cancelAccountDeletionAction,
  requestAccountDeletionAction,
} from "@/app/account/privacy/actions";
import { requireRole } from "@/lib/auth/rbac";
import { isSmtpConfigured } from "@/lib/email/smtp";
import {
  getMemberConsentRecords,
  getMemberDeletionRequests,
  isFutureTimestamp,
} from "@/lib/legal/gdpr";

export const metadata: Metadata = {
  title: "Privacy & Data Rights",
  robots: {
    index: false,
    follow: false,
  },
};

interface AccountPrivacyPageProps {
  searchParams: Promise<{
    sent?: string;
    ref?: string;
    cancelled?: string;
    error?: string;
  }>;
}

export default async function AccountPrivacyPage({
  searchParams,
}: AccountPrivacyPageProps) {
  const [{ user, profile }, params] = await Promise.all([
    requireRole("MEMBER", "/account/privacy"),
    searchParams,
  ]);

  const [consentRecords, deletionRequests] = await Promise.all([
    getMemberConsentRecords(user.id),
    getMemberDeletionRequests(user.id),
  ]);

  const pendingRequest = deletionRequests.find(
    (req) =>
      req.status === "PENDING_EMAIL_CONFIRMATION" &&
      isFutureTimestamp(req.token_expires_at)
  );

  const smtpReady = isSmtpConfigured();

  return (
    <div className="space-y-8">
      {params.sent === "1" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="space-y-1">
            <p className="font-semibold">
              Confirmation email sent ({params.ref || "Reference generated"})
            </p>
            <p className="text-xs leading-relaxed text-emerald-900">
              Please open the confirmation email sent to{" "}
              <strong>{profile.email}</strong> and click the verification link
              within 24 hours to permanently delete your account and all files.
              Your data remains intact until you complete that step.
            </p>
          </div>
        </div>
      ) : null}

      {params.cancelled === "1" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-thistle-300 bg-thistle-50 p-4 text-sm text-thistle-950">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-thistle-700" />
          <span>
            Pending account deletion request cancelled. Your Member Portal and
            stationery files remain unchanged.
          </span>
        </div>
      ) : null}

      {params.error ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      {/* Retention Overview */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            <Clock className="h-4 w-4" />
            <span>Operational Retention: 6 Months</span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            Orders, Photographs &amp; PDF Proofs
          </h2>
          <p className="text-xs leading-relaxed text-stone">
            Uploaded family photographs, memorial wording, studio messages, and
            PDF proofs are retained for up to{" "}
            <strong className="text-ink">6 months</strong> so you can order
            additional keepsakes, or erased immediately upon your email-confirmed
            request below.
          </p>
          <Link
            href="/legal/data-retention"
            className="inline-block text-xs font-semibold text-thistle-900 underline"
          >
            Read full Data Retention Schedule
          </Link>
        </div>

        <div className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            <ShieldCheck className="h-4 w-4" />
            <span>Accountability Proof: 12 Months</span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            GDPR Consent &amp; Erasure Confirmations
          </h2>
          <p className="text-xs leading-relaxed text-stone">
            Under UK GDPR Article 5(2) &amp; Article 7(1), timestamped consent
            approvals and completed deletion confirmation receipts (without
            any photos or order wording) are kept securely for up to{" "}
            <strong className="text-ink">12 months</strong> as regulatory proof.
          </p>
          <Link
            href="/legal/privacy"
            className="inline-block text-xs font-semibold text-thistle-900 underline"
          >
            Read Privacy Policy
          </Link>
        </div>
      </section>

      {/* Data Portability / JSON Export */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            Export Your Personal Data (UK GDPR Art. 20)
          </h2>
          <p className="text-sm text-stone">
            Download a portable JSON copy of your profile details, stationery
            orders, messages, and consent approvals recorded under your account.
          </p>
        </div>
        <a
          href="/api/account/export"
          className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-parchment px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-50"
        >
          <Download className="h-4 w-4" />
          <span>Download My Data (JSON)</span>
        </a>
      </section>

      {/* Consent Receipts */}
      <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            Your Recorded Consent Approvals
          </h2>
          <p className="text-xs text-stone">
            Audit trail of permissions you explicitly granted on registration,
            artwork upload, or cookie updates (retained up to 12 months).
          </p>
        </div>

        {consentRecords.length === 0 ? (
          <p className="rounded-xl bg-parchment/50 p-4 text-xs text-stone">
            No consent receipts recorded under this account yet (or SQL
            migration <code>004_gdpr_legal_compliance.sql</code> is pending).
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-thistle-900/10">
            <table className="min-w-full divide-y divide-thistle-900/10 text-left text-xs">
              <thead className="bg-thistle-50">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-thistle-950">
                    Consent Type
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-thistle-950">
                    Policy Version
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-thistle-950">
                    Consented At
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-thistle-950">
                    Retained Until
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-thistle-900/10 bg-white">
                {consentRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td className="px-4 py-2.5 font-semibold text-thistle-900">
                      {rec.consent_type}
                    </td>
                    <td className="px-4 py-2.5 text-ink">{rec.policy_version}</td>
                    <td className="px-4 py-2.5 text-stone">
                      {new Date(rec.consented_at).toLocaleString("en-GB")}
                    </td>
                    <td className="px-4 py-2.5 text-stone">
                      {new Date(rec.retain_until).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pending Request or Danger Zone */}
      <section className="rounded-2xl border border-red-200 bg-white p-6 space-y-5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-700">
            <Trash2 className="h-3.5 w-3.5" />
            Right to Erasure (UK GDPR Art. 17)
          </span>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Delete My Account &amp; All Data
          </h2>
          <p className="text-sm leading-relaxed text-stone">
            Permanently erases your profile, login access, all orders, uploaded
            family photographs, custom wording, PDF proofs, and messages. We send
            a verification link to <strong className="text-ink">{profile.email}</strong>{" "}
            first so your account can never be deleted without email approval.
          </p>
        </div>

        {profile.role !== "MEMBER" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            You are signed in with a staff role (<strong>{profile.role}</strong>).
            To protect print-desk continuity, staff accounts must be managed inside{" "}
            <Link href="/super-admin/users" className="font-semibold underline">
              /super-admin/users
            </Link>
            .
          </div>
        ) : pendingRequest ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-3">
            <p className="text-sm font-semibold text-amber-950">
              Pending Email Confirmation ({pendingRequest.reference_code})
            </p>
            <p className="text-xs leading-relaxed text-amber-900">
              A confirmation link was sent to <strong>{profile.email}</strong>{" "}
              and remains valid until{" "}
              <strong>
                {new Date(pendingRequest.token_expires_at).toLocaleString("en-GB")}
              </strong>
              . Open the link in your inbox to complete permanent erasure, or
              cancel below.
            </p>
            <form action={cancelAccountDeletionAction}>
              <input type="hidden" name="requestId" value={pendingRequest.id} />
              <button
                type="submit"
                className="rounded-xl border border-amber-900/25 bg-white px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100"
              >
                Cancel Pending Deletion Request
              </button>
            </form>
          </div>
        ) : (
          <form action={requestAccountDeletionAction} className="space-y-4 max-w-xl">
            {!smtpReady ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                SMTP email credentials are not currently active in server
                environment variables. Add <code>SMTP_HOST</code>,{" "}
                <code>SMTP_USER</code>, and <code>SMTP_PASS</code> in{" "}
                <code>.env.local</code> before testing email-confirmed deletion.
              </p>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="confirmEmail"
                className="block text-sm font-medium text-ink"
              >
                Confirm your account email ({profile.email})
              </label>
              <input
                id="confirmEmail"
                name="confirmEmail"
                type="email"
                required
                placeholder={profile.email}
                className="w-full rounded-xl border border-red-200 bg-parchment/40 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink">
              <input
                id="acknowledgePermanent"
                name="acknowledgePermanent"
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-red-300 text-red-700 focus:ring-red-500"
              />
              <span>
                I understand that once confirmed via email, all orders,
                uploaded photographs, wording, PDF proofs, and messages are
                permanently erased and cannot be recovered, while a minimal
                erasure confirmation record is kept for 12 months under UK GDPR.
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-800"
            >
              <Trash2 className="h-4 w-4" />
              <span>Send Erasure Confirmation Email</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
