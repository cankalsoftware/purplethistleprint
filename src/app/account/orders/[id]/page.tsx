import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileImage,
  Info,
} from "lucide-react";
import { OrderMessageThread } from "@/components/portal/OrderMessageThread";
import { OrderStatusTimeline } from "@/components/portal/OrderStatusTimeline";
import { PayOrderButton } from "@/components/portal/PayOrderButton";
import { ProofReviewCard } from "@/components/portal/ProofReviewCard";
import { hasRequiredRole, requireRole } from "@/lib/auth/rbac";
import { CALL_FOR_UPDATE_LABEL } from "@/lib/cms/defaults";
import {
  DELIVERY_METHOD_LABELS,
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/orders/constants";
import { getMemberOrderDetail } from "@/lib/orders/queries";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    created?: string;
    payment?: string;
    proofUpdated?: string;
    stripe?: string;
    error?: string;
  }>;
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: OrderDetailPageProps) {
  const [{ user, profile }, resolvedParams, query] = await Promise.all([
    requireRole("MEMBER", "/account"),
    params,
    searchParams,
  ]);

  const isStaff = hasRequiredRole(profile.role, "ADMIN");
  const order = await getMemberOrderDetail(user.id, resolvedParams.id, isStaff);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold tracking-wider text-thistle-700">
            {order.order_number}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              ORDER_STATUS_BADGE_CLASSES[order.status]
            }`}
          >
            {ORDER_STATUS_LABELS[order.status]}
          </span>
        </div>
      </div>

      {/* Status & Feedback Banners */}
      {query.created === "1" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Your order <strong>{order.order_number}</strong> has been received by
            our Glasgow studio. We will prepare and upload your digital PDF
            proof shortly.
          </span>
        </div>
      ) : null}

      {query.payment === "success" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Payment received via Stripe. Your order status will confirm
            automatically once Stripe processes the receipt.
          </span>
        </div>
      ) : null}

      {query.payment === "cancelled" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Card checkout was cancelled. Your order is saved safely — you may pay
            now or wait until your PDF proof is ready.
          </span>
        </div>
      ) : null}

      {query.stripe === "unconfigured" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Online Stripe Checkout keys are not yet active in this environment.
            Your order has been logged for proofing and manual payment
            arrangement.
          </span>
        </div>
      ) : null}

      {query.proofUpdated === "1" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Thank you — your proof review response has been recorded for our
            Glasgow print desk.
          </span>
        </div>
      ) : null}

      {query.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{query.error}</span>
        </div>
      ) : null}

      {/* Visual Order Progress */}
      <OrderStatusTimeline currentStatus={order.status} />

      {/* Order Summary & Payment */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Stationery & Service Details
          </h2>

          {order.items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-thistle-900/10 bg-parchment/40 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-xl font-semibold text-thistle-950">
                  {item.product_name}
                </h3>
                <span className="text-xs font-semibold text-thistle-900">
                  {order.payment_status === "PAID"
                    ? "Paid"
                    : CALL_FOR_UPDATE_LABEL}
                </span>
              </div>

              {item.selected_options &&
              Object.keys(item.selected_options).length > 0 ? (
                <dl className="grid gap-1.5 text-xs text-stone sm:grid-cols-2">
                  {Object.entries(item.selected_options).map(([k, v]) => (
                    <div key={k}>
                      <dt className="inline font-semibold text-ink">{k}: </dt>
                      <dd className="inline">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {item.custom_wording ? (
                <div className="border-t border-thistle-900/10 pt-2">
                  <p className="text-xs font-semibold text-thistle-950">
                    Submitted Wording & Readings
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-stone">
                    {item.custom_wording}
                  </p>
                </div>
              ) : null}
            </div>
          ))}

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {order.deceased_name ? (
              <div>
                <dt className="text-xs font-semibold text-stone">
                  In Memory Of
                </dt>
                <dd className="font-medium text-ink">{order.deceased_name}</dd>
              </div>
            ) : null}
            {order.service_date ? (
              <div>
                <dt className="text-xs font-semibold text-stone">
                  Service Date
                </dt>
                <dd className="font-medium text-ink">{order.service_date}</dd>
              </div>
            ) : null}
            {order.service_venue ? (
              <div>
                <dt className="text-xs font-semibold text-stone">
                  Venue / Crematorium
                </dt>
                <dd className="font-medium text-ink">{order.service_venue}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-semibold text-stone">
                Collection / Delivery
              </dt>
              <dd className="font-medium text-ink">
                {DELIVERY_METHOD_LABELS[order.delivery_method]}
              </dd>
            </div>
          </dl>

          {order.signed_uploads.length > 0 ? (
            <div className="border-t border-thistle-900/10 pt-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                Uploaded Family Photos & Files
              </h3>
              <ul className="space-y-2">
                {order.signed_uploads.map((file) => (
                  <li
                    key={file.path}
                    className="flex items-center justify-between rounded-xl bg-parchment px-3.5 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <FileImage className="h-4 w-4 text-thistle-700" />
                      {file.name}
                    </span>
                    {file.signedUrl ? (
                      <a
                        href={file.signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-thistle-900 hover:underline"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Quote & Payment Status
          </h2>

          <dl className="space-y-2.5 border-y border-thistle-900/10 py-4 text-sm">
            <div className="flex justify-between text-stone">
              <dt>Delivery Option</dt>
              <dd className="font-medium text-ink">
                {DELIVERY_METHOD_LABELS[order.delivery_method]}
              </dd>
            </div>
            <div className="flex justify-between text-base font-bold text-thistle-950">
              <dt>Pricing</dt>
              <dd>
                {order.payment_status === "PAID"
                  ? "Paid"
                  : CALL_FOR_UPDATE_LABEL}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-stone">
            Please call our studio desk or email{" "}
            <a
              href="mailto:sales@purplethistleprint.com"
              className="font-semibold text-thistle-900 hover:underline"
            >
              sales@purplethistleprint.com
            </a>{" "}
            for current pricing updates on this order.
          </p>

          <div className="space-y-1.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone">
              Payment Status
            </p>
            <p className="font-semibold text-thistle-950">
              {PAYMENT_STATUS_LABELS[order.payment_status]}
            </p>
            <p className="text-xs text-stone">
              Selected method: {PAYMENT_METHOD_LABELS[order.payment_method]}
            </p>
          </div>

          {order.payment_status !== "PAID" &&
          order.payment_status !== "REFUNDED" &&
          order.status !== "CANCELLED" ? (
            <PayOrderButton orderId={order.id} />
          ) : null}
        </section>
      </div>

      {/* Digital PDF Proofs */}
      <section id="proofs" className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Digital PDF Proofs
          </h2>
          <p className="text-sm text-stone">
            Review every page carefully before approving for print production.
          </p>
        </div>

        {order.proofs.length === 0 ? (
          <div className="rounded-2xl border border-thistle-900/10 bg-white p-6 text-sm text-stone">
            No PDF proof has been uploaded yet. Our Glasgow design desk will
            upload Proof v1 here shortly and notify you.
          </div>
        ) : (
          <div className="space-y-4">
            {order.proofs.map((proof) => (
              <ProofReviewCard
                key={proof.id}
                orderId={order.id}
                proof={proof}
              />
            ))}
          </div>
        )}
      </section>

      {/* Member <-> Admin Messages */}
      <OrderMessageThread
        orderId={order.id}
        currentUserId={user.id}
        messages={order.messages}
      />
    </div>
  );
}
