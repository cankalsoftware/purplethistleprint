import Link from "next/link";
import { Activity } from "lucide-react";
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
];

export default async function SuperAdminAuditPage({
  searchParams,
}: SuperAdminAuditPageProps) {
  const params = await searchParams;
  const activeAction =
    params.action && COMMON_ACTIONS.includes(params.action)
      ? params.action
      : undefined;

  const logs = await getSuperAdminAuditLogs(60, activeAction);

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
    </div>
  );
}
