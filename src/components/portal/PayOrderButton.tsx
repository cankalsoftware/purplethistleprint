"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { formatGbpFromPence } from "@/lib/cms/defaults";

interface PayOrderButtonProps {
  orderId: string;
  totalPence: number;
}

export function PayOrderButton({ orderId, totalPence }: PayOrderButtonProps) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const payload = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        setErrorMessage(
          payload.error || "Unable to open Stripe Checkout at the moment."
        );
        setLoading(false);
        return;
      }

      window.location.href = payload.url;
    } catch {
      setErrorMessage("Network error while contacting payment checkout.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-thistle-950 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4" />
        )}
        <span>Pay {formatGbpFromPence(totalPence)} Online (Stripe GBP)</span>
      </button>
      {errorMessage ? (
        <p className="text-xs font-medium text-amber-900">{errorMessage}</p>
      ) : null}
    </div>
  );
}
