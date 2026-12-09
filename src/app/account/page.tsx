import Link from "next/link";
import {
  ArrowRight,
  FileCheck2,
  MessageSquare,
  PackageCheck,
  PlusCircle,
  SlidersHorizontal,
} from "lucide-react";
import { requireRole } from "@/lib/auth/rbac";
import { formatGbpFromPence } from "@/lib/cms/defaults";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/constants";
import { getMemberOrders } from "@/lib/orders/queries";

interface AccountPageProps {
  searchParams: Promise<{
    product?: string;
    payment?: string;
    delivery?: string;
    total?: string;
    opts?: string;
  }>;
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const [{ user }, params] = await Promise.all([
    requireRole("MEMBER", "/account"),
    searchParams,
  ]);

  const orders = await getMemberOrders(user.id);
  const totalPence = params.total ? Number(params.total) : NaN;
  const hasSelectedProduct = Boolean(params.product);

  const activeCount = orders.filter(
    (o) => o.status !== "COMPLETED" && o.status !== "CANCELLED"
  ).length;
  const proofsAwaitingCount = orders.reduce(
    (sum, o) => sum + o.pendingProofCount,
    0
  );
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;

  const newOrderQuery = new URLSearchParams();
  if (params.product) newOrderQuery.set("product", params.product);
  if (params.payment) newOrderQuery.set("payment", params.payment);
  if (params.delivery) newOrderQuery.set("delivery", params.delivery);
  if (params.opts) newOrderQuery.set("opts", params.opts);
  const newOrderHref = newOrderQuery.toString()
    ? `/account/new?${newOrderQuery.toString()}`
    : "/account/new";

  return (
    <div className="space-y-8">
      {hasSelectedProduct ? (
        <div className="rounded-2xl border border-thistle-700/25 bg-thistle-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-thistle-700">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Ready to Submit Your Selected Stationery
              </span>
              <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                {params.product}
              </h2>
              {params.opts ? (
                <p className="text-sm text-ink">{params.opts}</p>
              ) : null}
              <p className="text-xs text-stone">
                Payment:{" "}
                <span className="font-semibold text-thistle-950">
                  {params.payment || "PAY_ON_PROOF_APPROVAL"}
                </span>{" "}
                · Delivery:{" "}
                <span className="font-semibold text-thistle-950">
                  {params.delivery || "GLASGOW_COLLECTION"}
                </span>
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              {Number.isFinite(totalPence) && totalPence > 0 ? (
                <p className="font-serif text-2xl font-bold text-thistle-950">
                  {formatGbpFromPence(totalPence)}
                </p>
              ) : null}
              <Link
                href={newOrderHref}
                className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
              >
                Complete Order & Upload Photos
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Active Print Orders
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Proofs Awaiting Review
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {proofsAwaitingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Completed Orders
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-thistle-950">
            {completedCount}
          </p>
        </div>
      </div>

      {/* Start New Order CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Start a Funeral Stationery Order
          </h2>
          <p className="mt-1 text-sm text-stone">
            Upload family photographs & wording, choose Stripe GBP checkout or
            Request Proof / Pay on Approval.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-white px-4 py-3 text-sm font-semibold text-thistle-950 hover:bg-thistle-50"
          >
            Browse Catalogue
          </Link>
          <Link
            href={newOrderHref}
            className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-3 text-sm font-semibold text-white hover:bg-thistle-950"
          >
            <PlusCircle className="h-4 w-4" />
            New Print Order
          </Link>
        </div>
      </div>

      {/* Orders List */}
      <section aria-labelledby="orders-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="orders-heading"
            className="font-serif text-2xl font-semibold text-thistle-950"
          >
            Your Funeral & Memorial Orders
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-thistle-900/10 bg-white p-8 text-center space-y-3">
            <PackageCheck className="mx-auto h-8 w-8 text-thistle-700" />
            <h3 className="font-serif text-xl font-semibold text-thistle-950">
              No orders placed yet
            </h3>
            <p className="mx-auto max-w-md text-sm text-stone">
              When you submit an order, you can track progress here, review PDF
              proofs, and message our Glasgow print team directly.
            </p>
            <div className="pt-2">
              <Link
                href="/account/new"
                className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
              >
                Place Your First Order
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6 transition-shadow hover:shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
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
                    {order.pendingProofCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
                        <FileCheck2 className="h-3 w-3" />
                        Proof Ready for Review
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-serif text-xl font-semibold text-thistle-950">
                    {order.primaryProductName}
                    {order.deceased_name ? ` — ${order.deceased_name}` : ""}
                  </h3>

                  <p className="text-xs text-stone">
                    Placed {new Date(order.created_at).toLocaleDateString("en-GB")} ·{" "}
                    {PAYMENT_STATUS_LABELS[order.payment_status]} ·{" "}
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {order.messageCount} message{order.messageCount === 1 ? "" : "s"}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-serif text-2xl font-bold text-thistle-950">
                    {formatGbpFromPence(order.total_pence)}
                  </p>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                  >
                    View Order & Proofs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
