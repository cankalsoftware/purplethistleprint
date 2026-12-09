import Link from "next/link";
import { AlertCircle, ArrowRight, LifeBuoy, MessageSquare, Send } from "lucide-react";
import { createSupportTicketAction } from "@/app/admin/actions";
import { getAdminSupportTickets } from "@/lib/admin/queries";
import { publicEnv } from "@/lib/env";

interface AdminSupportPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminSupportPage({
  searchParams,
}: AdminSupportPageProps) {
  const [params, tickets] = await Promise.all([
    searchParams,
    getAdminSupportTickets(),
  ]);

  return (
    <div className="space-y-8">
      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Create Support Ticket Form */}
        <form
          action={createSupportTicketAction}
          className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-thistle-700">
            <LifeBuoy className="h-4 w-4" />
            <span>Message {publicEnv.superAdminName}</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Request Design Change or Technical Support
          </h2>
          <p className="text-xs leading-relaxed text-stone">
            Tickets raised here go directly to the Super Admin engineering team at{" "}
            <strong>{publicEnv.superAdminName}</strong>.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Subject *
            </label>
            <input
              name="subject"
              type="text"
              required
              placeholder="e.g. Adjust hero spacing on mobile or add new card finish"
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Category
              </label>
              <select
                name="category"
                defaultValue="DESIGN_CHANGE"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs text-ink outline-none focus:border-thistle-700"
              >
                <option value="DESIGN_CHANGE">Design Change</option>
                <option value="FRONTEND_ISSUE">Frontend Issue</option>
                <option value="BACKEND_ISSUE">Backend Issue</option>
                <option value="FEATURE_REQUEST">Feature Request</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Priority
              </label>
              <select
                name="priority"
                defaultValue="MEDIUM"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs text-ink outline-none focus:border-thistle-700"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Page / URL Reference (optional)
            </label>
            <input
              name="pageReference"
              type="text"
              placeholder="e.g. /products/funeral-order-of-service-8pp"
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Details *
            </label>
            <textarea
              name="description"
              rows={4}
              required
              placeholder="Describe the design update, issue, or new feature..."
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Screenshot or Attachment (optional, max 10 MB)
            </label>
            <input
              name="screenshot"
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 p-2 text-xs text-ink"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-thistle-900 px-4 py-3 text-sm font-semibold text-white hover:bg-thistle-950"
          >
            <Send className="h-4 w-4" />
            Send Ticket to {publicEnv.superAdminName}
          </button>
        </form>

        {/* Ticket History */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Submitted Support Tickets ({tickets.length})
          </h2>

          {tickets.length === 0 ? (
            <div className="rounded-2xl border border-thistle-900/10 bg-white p-8 text-sm text-stone">
              No support tickets raised yet. Use the form on the left whenever
              you want design changes or technical help from{" "}
              {publicEnv.superAdminName}.
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-thistle-900/10 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-thistle-700">
                        {ticket.ticket_number}
                      </span>
                      <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 font-semibold text-thistle-900">
                        {ticket.status}
                      </span>
                      <span className="rounded-full bg-parchment px-2.5 py-0.5 font-medium text-stone">
                        {ticket.category.replace(/_/g, " ")} · {ticket.priority}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-thistle-950">
                      {ticket.subject}
                    </h3>
                    <p className="text-xs text-stone">
                      {new Date(ticket.created_at).toLocaleString("en-GB")} ·{" "}
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {ticket.message_count}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={`/admin/support/${ticket.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
                  >
                    Open Thread <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
