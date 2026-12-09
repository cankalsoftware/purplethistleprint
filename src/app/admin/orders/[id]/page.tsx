import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileImage,
  FileText,
  MessageSquare,
  Send,
  UploadCloud,
  User,
} from "lucide-react";
import {
  sendAdminOrderReplyAction,
  updateOrderAdminAction,
  uploadOrderProofAction,
} from "@/app/admin/actions";
import { getAdminOrderDetail } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/rbac";
import {
  DELIVERY_METHOD_LABELS,
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PROOF_STATUS_LABELS,
} from "@/lib/orders/constants";
import type { OrderStatus, PaymentStatus } from "@/types/domain";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}

const ALL_STATUSES: OrderStatus[] = [
  "RECEIVED",
  "DESIGNING",
  "PROOF_READY",
  "APPROVED",
  "PRINTING",
  "READY_FOR_COLLECTION",
  "DISPATCHED",
  "COMPLETED",
  "CANCELLED",
];

const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "AWAITING_APPROVAL",
  "PAID",
  "REFUNDED",
];

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: AdminOrderDetailPageProps) {
  const [{ user }, resolvedParams, query] = await Promise.all([
    requireRole("ADMIN", "/admin/orders"),
    params,
    searchParams,
  ]);

  const order = await getAdminOrderDetail(user.id, resolvedParams.id);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Orders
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

      {query.saved === "status" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Order and payment status updated.</span>
        </div>
      ) : null}

      {query.saved === "proof" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Digital proof uploaded to client portal and order status updated to{" "}
            <strong>Proof Ready</strong>.
          </span>
        </div>
      ) : null}

      {query.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{query.error}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Specification, Client Info, Uploads */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
              <User className="h-4 w-4" />
              <span>Client & Service Details</span>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-stone">Client</dt>
                <dd className="font-medium text-ink">
                  {order.member_profile?.full_name || "Registered Member"}
                </dd>
                <dd className="text-xs text-stone">
                  {order.member_profile?.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-stone">
                  Phone / Funeral Director
                </dt>
                <dd className="font-medium text-ink">
                  {order.member_profile?.phone || "Not provided"}
                </dd>
                {order.member_profile?.company_name ? (
                  <dd className="text-xs text-stone">
                    {order.member_profile.company_name}
                  </dd>
                ) : null}
              </div>
              <div>
                <dt className="text-xs font-semibold text-stone">
                  In Memory Of
                </dt>
                <dd className="font-medium text-ink">
                  {order.deceased_name || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-stone">
                  Service Date & Venue
                </dt>
                <dd className="font-medium text-ink">
                  {order.service_date || "Date TBC"}{" "}
                  {order.service_venue ? `· ${order.service_venue}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-stone">Delivery</dt>
                <dd className="font-medium text-ink">
                  {DELIVERY_METHOD_LABELS[order.delivery_method]}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-stone">
                  Payment Preference
                </dt>
                <dd className="font-medium text-ink">
                  {PAYMENT_METHOD_LABELS[order.payment_method]}
                </dd>
              </div>
            </dl>

            {order.customer_notes ? (
              <div className="rounded-xl bg-parchment/60 p-3.5 text-xs text-ink">
                <strong className="text-thistle-950">Client Notes: </strong>
                {order.customer_notes}
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Ordered Items & Submitted Wording
            </h2>
            {order.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-thistle-900/10 bg-parchment/40 p-4 space-y-2"
              >
                <h3 className="font-serif text-xl font-semibold text-thistle-950">
                  {item.product_name}
                </h3>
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
                      Submitted Wording
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-ink">
                      {item.custom_wording}
                    </p>
                  </div>
                ) : null}
              </div>
            ))}

            {order.signed_uploads.length > 0 ? (
              <div className="space-y-2 border-t border-thistle-900/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-thistle-700">
                  Client Uploaded Files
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
                          Download <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right: Status Updater & PDF Proof Uploader */}
        <div className="space-y-6 lg:col-span-5">
          <form
            action={updateOrderAdminAction}
            className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4"
          >
            <input type="hidden" name="orderId" value={order.id} />
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Update Order Stage
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Production Status
              </label>
              <select
                name="status"
                defaultValue={order.status}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {ORDER_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Payment Status
              </label>
              <select
                name="paymentStatus"
                defaultValue={order.payment_status}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              >
                {ALL_PAYMENT_STATUSES.map((p) => (
                  <option key={p} value={p}>
                    {PAYMENT_STATUS_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-thistle-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
            >
              Save Status Update
            </button>
          </form>

          <form
            action={uploadOrderProofAction}
            className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4"
          >
            <input type="hidden" name="orderId" value={order.id} />
            <div className="flex items-center gap-2">
              <UploadCloud className="h-5 w-5 text-thistle-700" />
              <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                Upload Digital PDF Proof
              </h2>
            </div>
            <p className="text-xs text-stone">
              Uploading a proof automatically increments the version number and
              sets the order status to <strong>Proof Ready</strong> for the
              client to approve.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Proof File (PDF, PNG, JPEG, max 15 MB) *
              </label>
              <input
                name="proofFile"
                type="file"
                required
                accept="application/pdf,image/png,image/jpeg,image/webp"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 p-2 text-xs text-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Studio Notes for Client (optional)
              </label>
              <textarea
                name="notes"
                rows={2}
                placeholder="e.g. Please check spelling of all names, hymn numbers, and service time."
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-xs text-ink outline-none focus:border-thistle-700"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-thistle-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-thistle-900"
            >
              Upload Proof & Notify Client
            </button>
          </form>
        </div>
      </div>

      {/* Proof History */}
      <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-thistle-950">
          Uploaded Proofs & Client Feedback
        </h2>
        {order.proofs.length === 0 ? (
          <p className="text-sm text-stone">No proofs uploaded yet.</p>
        ) : (
          <div className="space-y-3">
            {order.proofs.map((proof) => (
              <div
                key={proof.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-thistle-900/10 bg-parchment/40 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-thistle-700" />
                    <span className="text-sm font-semibold text-thistle-950">
                      Proof v{proof.version_number}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                      {PROOF_STATUS_LABELS[proof.status]}
                    </span>
                  </div>
                  {proof.notes ? (
                    <p className="text-xs text-stone">Note: {proof.notes}</p>
                  ) : null}
                  {proof.member_feedback ? (
                    <p className="text-xs font-medium text-ink">
                      Client feedback: {proof.member_feedback}
                    </p>
                  ) : null}
                </div>
                {proof.signed_url ? (
                  <a
                    href={proof.signed_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-thistle-900/20 bg-white px-3.5 py-2 text-xs font-semibold text-thistle-950 hover:bg-thistle-50"
                  >
                    Open Proof <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Member <-> Admin Messages */}
      <section
        id="messages"
        className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-thistle-700" />
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Client Message Thread
          </h2>
        </div>

        {order.messages.length === 0 ? (
          <p className="text-sm text-stone">No messages on this order yet.</p>
        ) : (
          <div className="space-y-3">
            {order.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-thistle-900/10 bg-parchment/50 p-4"
              >
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-thistle-950">
                    {msg.sender_name} ({msg.sender_role})
                  </span>
                  <span className="text-stone">
                    {new Date(msg.created_at).toLocaleString("en-GB")}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                  {msg.body}
                </p>
              </div>
            ))}
          </div>
        )}

        <form
          action={sendAdminOrderReplyAction}
          className="space-y-3 border-t border-thistle-900/10 pt-4"
        >
          <input type="hidden" name="orderId" value={order.id} />
          <textarea
            name="body"
            rows={3}
            required
            placeholder="Write a reply to the client..."
            className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
          >
            <Send className="h-3.5 w-3.5" />
            Send Reply to Client
          </button>
        </form>
      </section>
    </div>
  );
}
