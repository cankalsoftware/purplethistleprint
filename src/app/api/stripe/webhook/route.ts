import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { verifyStripeWebhookSignature } from "@/lib/payments/stripe";
import { logSecurityEvent } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface StripeWebhookEvent {
  type?: string;
  data?: {
    object?: {
      id?: string;
      payment_status?: string;
      amount_total?: number | null;
      currency?: string | null;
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
    logSecurityEvent("STRIPE_WEBHOOK_INVALID_SIGNATURE");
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
      const { data: existingOrder, error: lookupError } = await adminClient
        .from("orders")
        .select("id, total_pence, payment_status")
        .eq("id", orderId)
        .maybeSingle();

      if (lookupError) {
        logSecurityEvent("STRIPE_WEBHOOK_ORDER_LOOKUP_FAILED", {
          orderId,
          code: lookupError.code,
        });
        return NextResponse.json(
          { error: "Temporary order lookup failure." },
          { status: 500 }
        );
      }

      if (!existingOrder) {
        logSecurityEvent("STRIPE_WEBHOOK_ORDER_NOT_FOUND", { orderId });
        return NextResponse.json({ received: true }, { status: 200 });
      }

      if (
        existingOrder.payment_status === "PAID" ||
        existingOrder.payment_status === "REFUNDED"
      ) {
        return NextResponse.json(
          { received: true, skipped: true },
          { status: 200 }
        );
      }

      const normalizedCurrency = (session.currency ?? "").toLowerCase();
      if (
        normalizedCurrency !== "gbp" ||
        typeof session.amount_total !== "number" ||
        session.amount_total < existingOrder.total_pence
      ) {
        logSecurityEvent("STRIPE_WEBHOOK_AMOUNT_MISMATCH", {
          orderId,
          currency: normalizedCurrency || null,
          amountTotal: session.amount_total ?? null,
          expectedPence: existingOrder.total_pence,
        });
        return NextResponse.json(
          { error: "Payment currency or amount mismatch." },
          { status: 400 }
        );
      }

      const { data: updatedRows, error: updateError } = await adminClient
        .from("orders")
        .update({
          payment_status: "PAID",
          stripe_session_id: session.id ?? null,
        })
        .eq("id", orderId)
        .in("payment_status", ["PENDING", "AWAITING_APPROVAL"])
        .select("id");

      if (updateError) {
        logSecurityEvent("STRIPE_WEBHOOK_ORDER_UPDATE_FAILED", {
          orderId,
          code: updateError.code,
        });
        return NextResponse.json(
          { error: "Failed to persist payment state." },
          { status: 500 }
        );
      }

      if (Array.isArray(updatedRows) && updatedRows.length > 0) {
        const { error: auditError } = await adminClient.from("audit_logs").insert({
          actor_id: null,
          action: "ORDER_PAID_STRIPE",
          entity_type: "orders",
          entity_id: orderId,
          metadata: {
            stripe_session_id: session.id ?? null,
            order_number: session.metadata?.order_number ?? null,
            amount_total: session.amount_total,
            currency: normalizedCurrency,
          },
        });

        if (auditError) {
          logSecurityEvent("AUDIT_LOG_INSERT_FAILED", {
            action: "ORDER_PAID_STRIPE",
            orderId,
            code: auditError.code,
          });
        }
      }
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
