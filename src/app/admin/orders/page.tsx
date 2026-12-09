import Link from "next/link";
import { ArrowRight, FileCheck2, MessageSquare, Printer } from "lucide-react";
import { getAdminOrders } from "@/lib/admin/queries";
import { CALL_FOR_UPDATE_LABEL } from "@/lib/cms/defaults";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  PROOF_STATUS_LABELS,
} from "@/lib/orders/constants";
import type { OrderStatus } from "@/types/domain";

interface AdminOrdersPageProps {
  searchParams: Promise<{ status?: string }>;
}

const FILTER_STATUSES: ReadonlyArray<OrderStatus> = [
  "RECEIVED",
  "DESIGNING",
  "PROOF_READY",
  "APPROVED",
  "PRINTING",
  "READY_FOR_COLLECTION",
  "DISPATCHED",
  "COMPLETED",
];

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const params = await searchParams;
  const activeFilter = FILTER_STATUSES.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;

  const orders = await getAdminOrders(activeFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/orders"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            !activeFilter
              ? "bg-thistle-900 text-white"
              : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
          }`}
        >
          All Orders
        </Link>
        {FILTER_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeFilter === status
                ? "bg-thistle-900 text-white"
                : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
            }`}
          >
            {ORDER_STATUS_LABELS[status]}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-10 text-center space-y-2">
          <Printer className="mx-auto h-8 w-8 text-thistle-700" />
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            No orders match this view
          </h2>
          <p className="text-sm text-stone">
            Client orders submitted from the Member Portal will appear here for
            proofing, production updates, and messaging.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tracking-wider text-thistle-700">
                    {order.order_number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ORDER_STATUS_BADGE_CLASSES[order.status]
                    }`}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  {order.latest_proof_status ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-thistle-50 px-2.5 py-0.5 text-xs font-medium text-thistle-900">
                      <FileCheck2 className="h-3 w-3" />
                      {PROOF_STATUS_LABELS[order.latest_proof_status]}
                    </span>
                  ) : null}
                </div>

                <h2 className="font-serif text-xl font-semibold text-thistle-950">
                  {order.primary_product_name}
                  {order.deceased_name ? ` — ${order.deceased_name}` : ""}
                </h2>

                <p className="text-xs text-stone">
                  Client: <strong>{order.member_name || order.member_email}</strong>
                  {order.member_company ? ` (${order.member_company})` : ""} ·{" "}
                  {PAYMENT_STATUS_LABELS[order.payment_status]} ·{" "}
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    {order.message_count}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <span className="text-xs font-semibold text-thistle-950">
                  {order.payment_status === "PAID"
                    ? "Paid"
                    : CALL_FOR_UPDATE_LABEL}
                </span>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                >
                  Open Print Desk <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
