import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Send,
} from "lucide-react";
import {
  replySuperAdminTicketAction,
  updateSupportTicketStatusAction,
} from "@/app/super-admin/actions";
import { getAdminSupportTicketDetail } from "@/lib/admin/queries";
import type {
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/types/domain";

interface SuperAdminTicketDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; replied?: string; error?: string }>;
}

const ALL_STATUSES: SupportTicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];
const ALL_PRIORITIES: SupportTicketPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

export default async function SuperAdminTicketDetailPage({
  params,
  searchParams,
}: SuperAdminTicketDetailPageProps) {
  const [resolvedParams, query] = await Promise.all([params, searchParams]);
  const ticket = await getAdminSupportTicketDetail(resolvedParams.id);

  if (!ticket) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/super-admin/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ticket Queue
        </Link>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-thistle-700">
            {ticket.ticket_number}
          </span>
          <span className="rounded-full bg-thistle-100 px-3 py-1 font-semibold text-thistle-900">
            {ticket.status.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      {query.saved === "status" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Ticket status and priority updated.</span>
        </div>
      ) : null}

      {query.replied === "1" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Reply sent to Store Admin.</span>
        </div>
      ) : null}

      {query.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{query.error}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone">
              <span>{ticket.category.replace(/_/g, " ")}</span>
              <span>·</span>
              <span>
                From: {ticket.creator_name || ticket.creator_email || "Admin"}
              </span>
              {ticket.page_reference ? (
                <>
                  <span>·</span>
                  <span>Page: {ticket.page_reference}</span>
                </>
              ) : null}
            </div>
            <h1 className="font-serif text-3xl font-semibold text-thistle-950">
              {ticket.subject}
            </h1>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {ticket.description}
            </p>

            {ticket.signed_screenshots.length > 0 ? (
              <div className="flex flex-wrap gap-2 border-t border-thistle-900/10 pt-3">
                {ticket.signed_screenshots.map((file) =>
                  file.signedUrl ? (
                    <a
                      key={file.path}
                      href={file.signedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-50 px-3 py-1.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-100"
                    >
                      {file.name} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null
                )}
              </div>
            ) : null}
          </div>

          <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-thistle-700" />
              <h2 className="font-serif text-2xl font-semibold text-thistle-950">
                Admin ↔ Super Admin Thread
              </h2>
            </div>

            {ticket.messages.length === 0 ? (
              <p className="text-sm text-stone">No replies posted yet.</p>
            ) : (
              <div className="space-y-3">
                {ticket.messages.map((msg) => (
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
              action={replySuperAdminTicketAction}
              className="space-y-3 border-t border-thistle-900/10 pt-4"
            >
              <input type="hidden" name="ticketId" value={ticket.id} />
              <textarea
                name="body"
                rows={3}
                required
                placeholder="Write a response to the Store Admin..."
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  name="nextStatus"
                  defaultValue=""
                  className="rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs text-ink outline-none focus:border-thistle-700"
                >
                  <option value="">Keep current status</option>
                  <option value="IN_PROGRESS">Mark In Progress</option>
                  <option value="RESOLVED">Mark Resolved</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Reply
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Ticket Triage Controls */}
        <aside className="lg:col-span-4">
          <form
            action={updateSupportTicketStatusAction}
            className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4"
          >
            <input type="hidden" name="ticketId" value={ticket.id} />
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              Ticket Triage
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Status
              </label>
              <select
                name="status"
                defaultValue={ticket.status}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink">
                Priority
              </label>
              <select
                name="priority"
                defaultValue={ticket.priority}
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
              >
                {ALL_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                name="assignToMe"
                defaultChecked={Boolean(ticket.assigned_to)}
                className="h-4 w-4 rounded"
              />
              Assign ticket to me
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-thistle-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-thistle-950"
            >
              Update Triage
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
