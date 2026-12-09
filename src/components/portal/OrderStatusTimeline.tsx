import { Check, Circle, XCircle } from "lucide-react";
import { ORDER_STATUS_STEPS } from "@/lib/orders/constants";
import type { OrderStatus } from "@/types/domain";

interface OrderStatusTimelineProps {
  currentStatus: OrderStatus;
}

export function OrderStatusTimeline({
  currentStatus,
}: OrderStatusTimelineProps) {
  if (currentStatus === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-900">
          <XCircle className="h-6 w-6 shrink-0 text-red-600" />
          <div>
            <h2 className="font-serif text-xl font-semibold">
              Order Cancelled
            </h2>
            <p className="text-sm text-red-800">
              This order was cancelled. Please contact our Glasgow print desk or
              start a new order if needed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentIdx = ORDER_STATUS_STEPS.findIndex(
    (step) => step.status === currentStatus
  );

  return (
    <section
      aria-label="Order Progress"
      className="rounded-2xl border border-thistle-900/10 bg-white p-6"
    >
      <h2 className="font-serif text-2xl font-semibold text-thistle-950">
        Order Progress
      </h2>
      <p className="mt-1 text-sm text-stone">
        Live status from initial typesetting through proof sign-off and print.
      </p>

      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ORDER_STATUS_STEPS.map((step, idx) => {
          const isCompleted = currentIdx > idx || currentStatus === "COMPLETED";
          const isCurrent = currentIdx === idx && currentStatus !== "COMPLETED";

          return (
            <li
              key={step.status}
              className={`rounded-xl border p-4 transition-colors ${
                isCurrent
                  ? "border-thistle-900 bg-thistle-50 ring-1 ring-thistle-900"
                  : isCompleted
                    ? "border-emerald-200 bg-emerald-50/50"
                    : "border-thistle-900/10 bg-parchment/40"
              }`}
            >
              <div className="flex items-center gap-2">
                {isCompleted ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                ) : isCurrent ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-thistle-900 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                ) : (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-thistle-900/20 bg-white text-stone">
                    <Circle className="h-3 w-3" />
                  </span>
                )}
                <span
                  className={`text-xs font-semibold uppercase tracking-wide ${
                    isCurrent
                      ? "text-thistle-950"
                      : isCompleted
                        ? "text-emerald-900"
                        : "text-stone"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone">
                {step.description}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
