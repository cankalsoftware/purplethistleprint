import { MessageSquare, Send } from "lucide-react";
import { sendOrderMessageAction } from "@/app/account/actions";
import type { OrderMessage } from "@/types/domain";

interface OrderMessageThreadProps {
  orderId: string;
  currentUserId: string;
  messages: OrderMessage[];
}

export function OrderMessageThread({
  orderId,
  currentUserId,
  messages,
}: OrderMessageThreadProps) {
  return (
    <section
      id="messages"
      className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-5 w-5 text-thistle-700" />
        <div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Studio Messages
          </h2>
          <p className="text-sm text-stone">
            Communicate directly with our Glasgow print desk about this order.
          </p>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-thistle-900/10 bg-parchment/40 p-5 text-sm text-stone">
          No messages yet. Use the box below if you would like to add extra
          notes, confirm collection times, or ask a question.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const isOwn = msg.sender_id === currentUserId;
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 ${
                  isOwn
                    ? "border-thistle-900/15 bg-thistle-50/70"
                    : "border-thistle-900/10 bg-parchment/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-thistle-950">
                    {msg.sender_name || "Participant"}{" "}
                    <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-thistle-700">
                      {msg.sender_role === "MEMBER" ? "Client" : "Print Desk"}
                    </span>
                  </span>
                  <span className="text-stone">
                    {new Date(msg.created_at).toLocaleString("en-GB")}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {msg.body}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <form
        action={sendOrderMessageAction}
        className="space-y-3 border-t border-thistle-900/10 pt-4"
      >
        <input type="hidden" name="orderId" value={orderId} />
        <label htmlFor="message-body" className="block text-xs font-semibold text-ink">
          Send a message to Purple Thistle Print
        </label>
        <textarea
          id="message-body"
          name="body"
          rows={3}
          required
          placeholder="Write your message here..."
          className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-thistle-950"
        >
          <Send className="h-3.5 w-3.5" />
          Send Message
        </button>
      </form>
    </section>
  );
}
