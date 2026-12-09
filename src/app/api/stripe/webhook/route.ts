import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { verifyStripeWebhookSignature } from "@/lib/payments/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface StripeWebhookEvent {
  type?: string;
  data?: {
    object?: {
      id?: string;
      payment_status?: string;
      client_reference_id?: string | null;
      metadata?: Record<string, string> | null;
    };
  };
}

export async function POST(request: Request) {
  const { stripeWebhookSecret } = getServerEnv();
  const adminClient = createSupabaseAdminClient();

  if (!stripeWebhookSecret || !adminClient) {
    return NextResponse.json(
      { error: "Stripe webhook endpoint is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get("stripe-signature");

  if (!verifyStripeWebhookSignature(rawBody, signatureHeader, stripeWebhookSecret)) {
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    );
  }

  let event: StripeWebhookEvent;
  try {
    event = JSON.parse(rawBody) as StripeWebhookEvent;
  } catch {
    return NextResponse.json(
      { error: "Malformed webhook JSON payload." },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data?.object;
    const orderId =
      session?.metadata?.order_id || session?.client_reference_id || null;

    if (orderId && session?.payment_status === "paid") {
      await adminClient
        .from("orders")
        .update({
          payment_status: "PAID",
          stripe_session_id: session.id ?? null,
        })
        .eq("id", orderId);

      await adminClient.from("audit_logs").insert({
        actor_id: null,
        action: "ORDER_PAID_STRIPE",
        entity_type: "orders",
        entity_id: orderId,
        metadata: {
          stripe_session_id: session.id ?? null,
          order_number: session.metadata?.order_number ?? null,
        },
      });
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
