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
import { replySupportTicketAction } from "@/app/admin/actions";
import { getAdminSupportTicketDetail } from "@/lib/admin/queries";
import { publicEnv } from "@/lib/env";

interface AdminSupportDetailProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; replied?: string; error?: string }>;
}

export default async function AdminSupportDetailPage({
  params,
  searchParams,
}: AdminSupportDetailProps) {
  const [resolvedParams, query] = await Promise.all([params, searchParams]);
  const ticket = await getAdminSupportTicketDetail(resolvedParams.id);

  if (!ticket) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/support"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Support Desk
        </Link>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-thistle-700">
            {ticket.ticket_number}
          </span>
          <span className="rounded-full bg-thistle-100 px-3 py-1 font-semibold text-thistle-900">
            {ticket.status}
          </span>
        </div>
      </div>

      {query.created === "1" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Support ticket sent to {publicEnv.superAdminName}. You can add
            follow-up messages below.
          </span>
        </div>
      ) : null}

      {query.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{query.error}</span>
        </div>
      ) : null}

      <div className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone">
          <span>{ticket.category.replace(/_/g, " ")}</span>
          <span>·</span>
          <span>Priority: {ticket.priority}</span>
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
            Conversation with {publicEnv.superAdminName}
          </h2>
        </div>

        {ticket.messages.length === 0 ? (
          <p className="text-sm text-stone">
            No replies yet. {publicEnv.superAdminName} will respond here once
            reviewed.
          </p>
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
          action={replySupportTicketAction}
          className="space-y-3 border-t border-thistle-900/10 pt-4"
        >
          <input type="hidden" name="ticketId" value={ticket.id} />
          <textarea
            name="body"
            rows={3}
            required
            placeholder={`Add a message for ${publicEnv.superAdminName}...`}
            className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
          >
            <Send className="h-3.5 w-3.5" />
            Send Reply
          </button>
        </form>
      </section>
    </div>
  );
}
