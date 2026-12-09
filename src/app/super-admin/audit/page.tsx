import Link from "next/link";
import { Activity, ShieldCheck } from "lucide-react";
import { getSuperAdminComplianceRecords } from "@/lib/legal/gdpr";
import { getSuperAdminAuditLogs } from "@/lib/super-admin/queries";

interface SuperAdminAuditPageProps {
  searchParams: Promise<{ action?: string }>;
}

const COMMON_ACTIONS = [
  "UPDATE_USER_ROLE",
  "UPDATE_SUPPORT_TICKET",
  "REPLY_SUPPORT_TICKET",
  "UPDATE_SITE_SECTION",
  "UPDATE_FOOTER_SOCIAL",
  "UPLOAD_ORDER_PROOF",
  "UPDATE_ORDER_STATUS",
  "ORDER_PAID_STRIPE",
  "TOGGLE_ADMIN_PORTAL_CARD",
  "GDPR_ACCOUNT_ERASED",
];

export default async function SuperAdminAuditPage({
  searchParams,
}: SuperAdminAuditPageProps) {
  const params = await searchParams;
  const activeAction =
    params.action && COMMON_ACTIONS.includes(params.action)
      ? params.action
      : undefined;

  const [logs, compliance] = await Promise.all([
    getSuperAdminAuditLogs(60, activeAction),
    getSuperAdminComplianceRecords(20),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/super-admin/audit"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            !activeAction
              ? "bg-thistle-900 text-white"
              : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
          }`}
        >
          All Events
        </Link>
        {COMMON_ACTIONS.map((action) => (
          <Link
            key={action}
            href={`/super-admin/audit?action=${action}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeAction === action
                ? "bg-thistle-900 text-white"
                : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
            }`}
          >
            {action}
          </Link>
        ))}
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-10 text-center space-y-2">
          <Activity className="mx-auto h-8 w-8 text-thistle-700" />
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            No audit events recorded yet
          </h2>
          <p className="text-sm text-stone">
            Role changes, CMS updates, PDF proof uploads, Stripe receipts, and
            ticket triage actions are logged here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-thistle-900/10 bg-white p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 font-bold text-thistle-900">
                    {entry.action}
                  </span>
                  <span className="font-medium text-ink">
                    {entry.entity_type}
                    {entry.entity_id ? ` · ${entry.entity_id}` : ""}
                  </span>
                </div>
                <span className="text-stone">
                  {new Date(entry.created_at).toLocaleString("en-GB")}
                </span>
              </div>

              <p className="text-xs text-stone">
                Actor:{" "}
                <strong className="text-ink">
                  {entry.actor_name || entry.actor_email || "System"}
                </strong>
              </p>

              {entry.metadata && Object.keys(entry.metadata).length > 0 ? (
                <pre className="overflow-x-auto rounded-xl bg-parchment/60 p-3 font-mono text-[11px] text-ink">
                  {JSON.stringify(entry.metadata, null, 2)}
                </pre>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {/* 12-Month UK GDPR Consent & Erasure Compliance Proofs */}
      <section className="space-y-4 border-t border-thistle-900/10 pt-8">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            <ShieldCheck className="h-4 w-4" />
            <span>UK GDPR 12-Month Accountability Evidence</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Recent Consent &amp; Erasure Confirmation Proofs
          </h2>
          <p className="text-xs text-stone">
            Minimal cryptographic receipts (masked email, SHA-256 hash, policy
            version, and 12-month retain-until timestamp) stored independently of
            deleted user accounts under UK GDPR Art. 5(2) &amp; Art. 7(1).
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-thistle-900/10 bg-white p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-thistle-950">
              Account Erasure Requests ({compliance.deletions.length})
            </h3>
            {compliance.deletions.length === 0 ? (
              <p className="text-xs text-stone">
                No account erasure confirmations recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-thistle-900/10 text-left text-xs">
                  <thead>
                    <tr className="text-thistle-950">
                      <th className="py-2 pr-3 font-semibold">Reference</th>
                      <th className="py-2 pr-3 font-semibold">Masked Email</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Retain Until</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-thistle-900/10">
                    {compliance.deletions.map((req) => (
                      <tr key={req.id}>
                        <td className="py-2 pr-3 font-mono text-[11px] font-semibold text-thistle-900">
                          {req.reference_code}
                        </td>
                        <td className="py-2 pr-3 text-ink">{req.email_masked}</td>
                        <td className="py-2 pr-3 font-medium text-stone">
                          {req.status}
                        </td>
                        <td className="py-2 text-stone">
                          {new Date(req.retain_until).toLocaleDateString("en-GB")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-thistle-900/10 bg-white p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-thistle-950">
              Consent Receipts ({compliance.consents.length})
            </h3>
            {compliance.consents.length === 0 ? (
              <p className="text-xs text-stone">
                No GDPR consent receipts recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-thistle-900/10 text-left text-xs">
                  <thead>
                    <tr className="text-thistle-950">
                      <th className="py-2 pr-3 font-semibold">Type</th>
                      <th className="py-2 pr-3 font-semibold">Masked Email</th>
                      <th className="py-2 pr-3 font-semibold">Version</th>
                      <th className="py-2 font-semibold">Retain Until</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-thistle-900/10">
                    {compliance.consents.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2 pr-3 font-semibold text-thistle-900">
                          {rec.consent_type}
                        </td>
                        <td className="py-2 pr-3 text-ink">{rec.email_masked}</td>
                        <td className="py-2 pr-3 text-stone">
                          {rec.policy_version}
                        </td>
                        <td className="py-2 text-stone">
                          {new Date(rec.retain_until).toLocaleDateString("en-GB")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
