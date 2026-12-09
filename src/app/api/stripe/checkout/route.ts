import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuthContext, hasRequiredRole } from "@/lib/auth/rbac";
import { publicEnv } from "@/lib/env";
import {
  createStripeCheckoutSession,
  isStripeConfigured,
} from "@/lib/payments/stripe";
import { logSecurityEvent } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const checkoutBodySchema = z.object({
  orderId: z.string().uuid("A valid order ID is required."),
});

export async function POST(request: Request) {
  const authContext = await getCurrentAuthContext();
  if (!authContext.user || !authContext.profile) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Online card payments via Stripe are not yet configured. You may still submit orders using Request Proof / Pay on Approval.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = checkoutBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid order ID." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database service unavailable." },
      { status: 503 }
    );
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, order_number, member_id, total_pence, payment_status")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (orderError || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const isStaff = hasRequiredRole(authContext.profile.role, "ADMIN");
  if (order.member_id !== authContext.user.id && !isStaff) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (order.payment_status === "PAID") {
    return NextResponse.json(
      { error: "This order has already been paid." },
      { status: 409 }
    );
  }

  const { data: firstItem } = await supabase
    .from("order_items")
    .select("product_name")
    .eq("order_id", order.id)
    .limit(1)
    .maybeSingle();

  // Always use server-configured base URL; never trust client Origin headers.
  const baseUrl = publicEnv.siteUrl.replace(/\/+$/, "");

  try {
    const session = await createStripeCheckoutSession({
      orderId: order.id,
      orderNumber: order.order_number,
      productTitle: firstItem?.product_name || "Funeral & Memorial Stationery",
      totalPence: order.total_pence,
      customerEmail: authContext.profile.email || authContext.user.email,
      successUrl: `${baseUrl}/account/orders/${order.id}?payment=success`,
      cancelUrl: `${baseUrl}/account/orders/${order.id}?payment=cancelled`,
    });

    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const { error: sessionUpdateError } = await adminClient
        .from("orders")
        .update({ stripe_session_id: session.id })
        .eq("id", order.id);

      if (sessionUpdateError) {
        logSecurityEvent("STRIPE_SESSION_ID_SAVE_FAILED", {
          orderId: order.id,
          code: sessionUpdateError.code,
        });
      }
    }

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (err) {
    logSecurityEvent("STRIPE_CHECKOUT_ERROR", {
      orderId: order.id,
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json(
      {
        error:
          "Unable to start Stripe Checkout right now. Please try again or choose Request Proof / Pay on Approval.",
      },
      { status: 502 }
    );
  }
}
