import Link from "next/link";
import { ArrowRight, LifeBuoy, MessageSquare } from "lucide-react";
import { getSuperAdminTickets } from "@/lib/super-admin/queries";
import type { SupportTicketStatus } from "@/types/domain";

interface SuperAdminTicketsPageProps {
  searchParams: Promise<{ status?: string }>;
}

const TICKET_STATUSES: ReadonlyArray<SupportTicketStatus> = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

export default async function SuperAdminTicketsPage({
  searchParams,
}: SuperAdminTicketsPageProps) {
  const params = await searchParams;
  const activeStatus = TICKET_STATUSES.includes(
    params.status as SupportTicketStatus
  )
    ? (params.status as SupportTicketStatus)
    : undefined;

  const tickets = await getSuperAdminTickets(activeStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/super-admin/tickets"
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !activeStatus
                ? "bg-thistle-900 text-white"
                : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
            }`}
          >
            All Tickets
          </Link>
          {TICKET_STATUSES.map((status) => (
            <Link
              key={status}
              href={`/super-admin/tickets?status=${status}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeStatus === status
                  ? "bg-thistle-900 text-white"
                  : "border border-thistle-900/15 bg-white text-stone hover:bg-thistle-50"
              }`}
            >
              {status.replace(/_/g, " ")}
            </Link>
          ))}
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-thistle-900/10 bg-white p-10 text-center space-y-2">
          <LifeBuoy className="mx-auto h-8 w-8 text-thistle-700" />
          <h2 className="font-serif text-xl font-semibold text-thistle-950">
            No support tickets in this queue
          </h2>
          <p className="text-sm text-stone">
            Tickets submitted by Store Admins from <code>/admin/support</code>{" "}
            will appear here for triage and resolution.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <article
              key={ticket.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-thistle-700">
                    {ticket.ticket_number}
                  </span>
                  <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 font-semibold text-thistle-900">
                    {ticket.status.replace(/_/g, " ")}
                  </span>
                  <span className="rounded-full bg-parchment px-2.5 py-0.5 font-medium text-stone">
                    {ticket.category.replace(/_/g, " ")} · {ticket.priority}
                  </span>
                </div>

                <h2 className="font-serif text-xl font-semibold text-thistle-950">
                  {ticket.subject}
                </h2>

                <p className="text-xs text-stone">
                  Raised by{" "}
                  <strong>
                    {ticket.creator_name || ticket.creator_email || "Store Admin"}
                  </strong>{" "}
                  · {new Date(ticket.created_at).toLocaleString("en-GB")} ·{" "}
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    {ticket.message_count}
                  </span>
                </p>
              </div>

              <Link
                href={`/super-admin/tickets/${ticket.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-thistle-900 px-4 py-2 text-xs font-semibold text-white hover:bg-thistle-950"
              >
                Triage & Reply <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
