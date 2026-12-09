import Link from "next/link";
import {
  ArrowRight,
  Edit3,
  FileText,
  LifeBuoy,
  Package,
  Printer,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/admin/queries";
import { publicEnv } from "@/lib/env";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/constants";

interface AdminPageProps {
  searchParams: Promise<{ section?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const [params, stats] = await Promise.all([
    searchParams,
    getAdminDashboardStats(),
  ]);

  const modules = [
    {
      href: "/admin/content",
      title: "Front Page CMS & Footer Social Links",
      description:
        "Edit every homepage section (hero, trust strip, how it works, Bearsden heritage, testimonials, FAQ) plus footer contact & social links.",
      icon: Edit3,
      tag: "Live CMS",
    },
    {
      href: "/admin/pages",
      title: "Info Pages & Bereavement Guides",
      description: `Manage ${stats.publishedPages} published info pages and ${stats.publishedPosts} bereavement guides in Markdown.`,
      icon: FileText,
      tag: "Live Editor",
    },
    {
      href: "/admin/products",
      title: "Stationery Catalogue Manager",
      description: `Manage ${stats.activeProducts} active funeral stationery products, categories, turnaround hours, and display order.`,
      icon: Package,
      tag: "Live Catalogue",
    },
    {
      href: "/admin/orders",
      title: "Order Pipeline & PDF Proof Uploader",
      description:
        "Update print stages, upload versioned PDF proofs to client accounts, inspect uploaded photos, and reply to families.",
      icon: Printer,
      tag: "Live Print Desk",
    },
    {
      href: "/admin/support",
      title: `Message Super Admin (${publicEnv.superAdminName})`,
      description:
        "Raise design change requests, frontend/backend bug reports, or new feature tickets directly with cankalsoftware.com.",
      icon: LifeBuoy,
      tag: `${stats.openTickets} Open`,
    },
  ];

  return (
    <div className="space-y-8">
      {params.section ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-thistle-700/25 bg-thistle-50 p-4 text-sm text-thistle-950">
          <span>
            Ready to edit homepage section{" "}
            <code className="font-semibold">{params.section}</code>.
          </span>
          <Link
            href={`/admin/content?section=${encodeURIComponent(params.section)}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-thistle-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
          >
            Open in Section Editor <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Total Client Orders
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Awaiting Proof Upload
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.pendingProofOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Approved / In Print
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.inPrintOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Open Super Admin Tickets
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {stats.openTickets}
          </p>
        </div>
      </div>

      {/* Portal Modules */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                    {mod.tag}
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
                Open Workspace <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Recent Client Orders
            </h2>
            <p className="text-sm text-stone">
              Latest orders placed through the Member Portal.
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
          >
            View All Orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="rounded-xl bg-parchment/50 p-5 text-sm text-stone">
            No client orders have been placed yet.
          </p>
        ) : (
          <div className="divide-y divide-thistle-900/10">
            {stats.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-thistle-700">
                      {order.order_number}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        ORDER_STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-thistle-950">
                    {order.primary_product_name}
                    {order.deceased_name ? ` — ${order.deceased_name}` : ""}
                  </p>
                  <p className="text-xs text-stone">
                    {order.member_name || order.member_email} ·{" "}
                    {PAYMENT_STATUS_LABELS[order.payment_status]}
                  </p>
                </div>

                <Link
                  href={`/admin/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                >
                  Manage Order & Proof <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
