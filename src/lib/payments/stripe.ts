import crypto from "node:crypto";
import { getServerEnv } from "@/lib/env";

export function isStripeConfigured(): boolean {
  return Boolean(getServerEnv().stripeSecretKey);
}

export interface CreateCheckoutSessionInput {
  orderId: string;
  orderNumber: string;
  productTitle: string;
  totalPence: number;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export interface StripeCheckoutSessionResponse {
  id: string;
  url: string;
}

/**
 * Creates a Stripe Checkout Session in GBP using Stripe's REST API directly
 * without adding extra runtime SDK dependencies.
 */
export async function createStripeCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<StripeCheckoutSessionResponse> {
  const { stripeSecretKey } = getServerEnv();
  if (!stripeSecretKey) {
    throw new Error("Stripe secret key is not configured.");
  }

  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", input.successUrl);
  params.set("cancel_url", input.cancelUrl);
  params.set("client_reference_id", input.orderId);
  params.set("customer_email", input.customerEmail);
  params.set("metadata[order_id]", input.orderId);
  params.set("metadata[order_number]", input.orderNumber);
  params.set("line_items[0][price_data][currency]", "gbp");
  params.set(
    "line_items[0][price_data][product_data][name]",
    `${input.productTitle} (${input.orderNumber})`
  );
  params.set(
    "line_items[0][price_data][unit_amount]",
    String(Math.max(50, Math.round(input.totalPence)))
  );
  params.set("line_items[0][quantity]", "1");

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
    signal: AbortSignal.timeout(10_000),
  });

  const payload = (await response.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.id || !payload.url) {
    throw new Error(
      payload.error?.message || "Failed to create Stripe Checkout session."
    );
  }

  return {
    id: payload.id,
    url: payload.url,
  };
}

/**
 * Verifies Stripe webhook HMAC-SHA256 signature and 300s timestamp tolerance.
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) {
    return false;
  }

  const parts = signatureHeader.split(",");
  let timestamp: string | null = null;
  const signatures: string[] = [];

  for (const part of parts) {
    const [key, value] = part.split("=");
    if (key === "t" && value) {
      timestamp = value;
    } else if (key === "v1" && value) {
      signatures.push(value);
    }
  }

  if (!timestamp || signatures.length === 0) {
    return false;
  }

  const timestampSec = Number(timestamp);
  if (!Number.isFinite(timestampSec)) {
    return false;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestampSec) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "hex");

  return signatures.some((sig) => {
    try {
      const candidateBuffer = Buffer.from(sig, "hex");
      if (candidateBuffer.length !== expectedBuffer.length) {
        return false;
      }
      return crypto.timingSafeEqual(candidateBuffer, expectedBuffer);
    } catch {
      return false;
    }
  });
}
