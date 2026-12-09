import Link from "next/link";
import {
  Activity,
  ArrowRight,
  LifeBuoy,
  Settings2,
  Users,
} from "lucide-react";
import { publicEnv } from "@/lib/env";
import { getSuperAdminOverviewStats } from "@/lib/super-admin/queries";

export default async function SuperAdminPage() {
  const stats = await getSuperAdminOverviewStats();

  const modules = [
    {
      href: "/super-admin/tickets",
      title: "Admin Support & Design Queue",
      description:
        "Triage, assign, reply to, and resolve DESIGN_CHANGE, FRONTEND_ISSUE, BACKEND_ISSUE, and FEATURE_REQUEST tickets raised by Store Admins.",
      icon: LifeBuoy,
      badge: `${stats.openTickets + stats.inProgressTickets} Active`,
    },
    {
      href: "/super-admin/users",
      title: "RBAC User & Role Management",
      description: `Manage ${stats.totalUsers} accounts (${stats.memberCount} Members · ${stats.adminCount} Admins · ${stats.superAdminCount} Super Admins).`,
      icon: Users,
      badge: `${stats.totalUsers} Users`,
    },
    {
      href: "/super-admin/env",
      title: "Environment & Integration Health",
      description: `Inspect Supabase, Stripe GBP, SMTP, and IndexNow readiness without exposing secrets, and toggle the storefront Admin Portal Card.`,
      icon: Settings2,
      badge: publicEnv.superAdminName,
    },
    {
      href: "/super-admin/audit",
      title: "System Audit Logs",
      description:
        "Browse the immutable activity trail across role changes, CMS updates, PDF proof uploads, Stripe receipts, and support tickets.",
      icon: Activity,
      badge: `${stats.auditLogCount} Events`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Open / Active Tickets
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.openTickets + stats.inProgressTickets}
          </p>
          <p className="mt-1 text-xs text-stone">
            {stats.resolvedTickets} resolved or closed
          </p>
        </div>

        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Registered Accounts
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.totalUsers}
          </p>
          <p className="mt-1 text-xs text-stone">
            {stats.adminCount} Admin · {stats.superAdminCount} Super Admin
          </p>
        </div>

        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Client Print Orders
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.totalOrders}
          </p>
          <p className="mt-1 text-xs text-stone">Across all statuses</p>
        </div>

        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Audit Log Events
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.auditLogCount}
          </p>
          <p className="mt-1 text-xs text-stone">Immutable trail</p>
        </div>
      </div>

      {/* Console Modules */}
      <div className="grid gap-6 md:grid-cols-2">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group flex flex-col justify-between rounded-2xl border border-thistle-900/10 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 text-thistle-700" />
                  <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                    {mod.badge}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                  {mod.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  {mod.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-thistle-900 group-hover:text-thistle-700">
                Open Console Section <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Open Tickets & Recent Audit Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Active Admin Tickets
            </h2>
            <Link
              href="/super-admin/tickets"
              className="text-xs font-semibold text-thistle-900 hover:underline"
            >
              View All →
            </Link>
          </div>

          {stats.recentTickets.length === 0 ? (
            <p className="rounded-xl bg-parchment/50 p-4 text-sm text-stone">
              No open or in-progress tickets right now.
            </p>
          ) : (
            <div className="divide-y divide-thistle-900/10">
              {stats.recentTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-xs font-bold text-thistle-700">
                      {ticket.ticket_number} · {ticket.priority}
                    </p>
                    <p className="text-sm font-semibold text-thistle-950">
                      {ticket.subject}
                    </p>
                  </div>
                  <Link
                    href={`/super-admin/tickets/${ticket.id}`}
                    className="shrink-0 rounded-lg bg-thistle-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-thistle-950"
                  >
                    Triage
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Recent Audit Activity
            </h2>
            <Link
              href="/super-admin/audit"
              className="text-xs font-semibold text-thistle-900 hover:underline"
            >
              Full Log →
            </Link>
          </div>

          {stats.recentAuditLogs.length === 0 ? (
            <p className="rounded-xl bg-parchment/50 p-4 text-sm text-stone">
              No audit log entries recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-thistle-900/10">
              {stats.recentAuditLogs.map((entry) => (
                <div key={entry.id} className="py-3 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-thistle-900">
                      {entry.action}
                    </span>
                    <span className="text-stone">
                      {new Date(entry.created_at).toLocaleString("en-GB")}
                    </span>
                  </div>
                  <p className="text-stone">
                    {entry.actor_name || entry.actor_email || "System"} ·{" "}
                    {entry.entity_type}
                    {entry.entity_id ? ` (${entry.entity_id})` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
