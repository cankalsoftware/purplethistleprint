"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hasRequiredRole, requireRole } from "@/lib/auth/rbac";
import { getProductBySlug } from "@/lib/cms/queries";
import { publicEnv } from "@/lib/env";
import { LEGAL_POLICY_VERSION } from "@/lib/legal/documents";
import { recordGdprConsent } from "@/lib/legal/gdpr";
import {
  calculateOrderPricing,
  generateOrderNumber,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_FILES,
} from "@/lib/orders/constants";
import {
  createStripeCheckoutSession,
  isStripeConfigured,
} from "@/lib/payments/stripe";
import {
  buildSafeStorageFilename,
  logSecurityEvent,
  validateUploadedFile,
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const uuidSchema = z.string().uuid();

const createOrderSchema = z.object({
  productSlug: z.string().trim().min(1, "Please choose a stationery format."),
  selectedOptionsJson: z.string().default("{}"),
  deliveryMethod: z.enum([
    "GLASGOW_COLLECTION",
    "GLASGOW_LOCAL_DELIVERY",
    "UK_COURIER",
  ]),
  paymentMethod: z.enum(["PAY_ON_PROOF_APPROVAL", "STRIPE_UPFRONT"]),
  deceasedName: z
    .string()
    .trim()
    .min(2, "Please enter the name for the order of service / memorial.")
    .max(160),
  serviceDate: z.string().trim().optional(),
  serviceVenue: z.string().trim().max(200).optional(),
  customWording: z.string().trim().max(8000).optional(),
  customerNotes: z.string().trim().max(2000).optional(),
  addressLine1: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  postcode: z.string().trim().max(20).optional(),
  acceptArtworkConsent: z.literal("on", {
    error:
      "Please confirm copyright permission, 6-month retention, and proof-approval terms before submitting.",
  }),
});

const reviewProofSchema = z.object({
  orderId: z.string().uuid(),
  proofId: z.string().uuid(),
  decision: z.enum(["APPROVED", "REVISION_REQUESTED"]),
  memberFeedback: z.string().trim().max(2000).optional(),
});

const sendMessageSchema = z.object({
  orderId: z.string().uuid(),
  body: z
    .string()
    .trim()
    .min(1, "Please enter a message before sending.")
    .max(2000),
});

export async function createOrderAction(formData: FormData): Promise<void> {
  const { user, profile } = await requireRole("MEMBER", "/account/new");

  const parsed = createOrderSchema.safeParse({
    productSlug: formData.get("productSlug"),
    selectedOptionsJson: formData.get("selectedOptionsJson") || "{}",
    deliveryMethod: formData.get("deliveryMethod"),
    paymentMethod: formData.get("paymentMethod"),
    deceasedName: formData.get("deceasedName"),
    serviceDate: formData.get("serviceDate") || undefined,
    serviceVenue: formData.get("serviceVenue") || undefined,
    customWording: formData.get("customWording") || undefined,
    customerNotes: formData.get("customerNotes") || undefined,
    addressLine1: formData.get("addressLine1") || undefined,
    city: formData.get("city") || undefined,
    postcode: formData.get("postcode") || undefined,
    acceptArtworkConsent: formData.get("acceptArtworkConsent"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check your order details.";
    redirect(`/account/new?error=${encodeURIComponent(message)}`);
  }

  const data = parsed.data;
  if (
    data.deliveryMethod !== "GLASGOW_COLLECTION" &&
    (!data.addressLine1 || !data.postcode)
  ) {
    redirect(
      `/account/new?product=${encodeURIComponent(data.productSlug)}&error=${encodeURIComponent(
        "Please enter a delivery address and postcode for local delivery or courier."
      )}`
    );
  }

  let rawOptionValues: Record<string, string> = {};
  try {
    const decoded = JSON.parse(data.selectedOptionsJson) as unknown;
    if (decoded && typeof decoded === "object" && !Array.isArray(decoded)) {
      rawOptionValues = decoded as Record<string, string>;
    }
  } catch {
    rawOptionValues = {};
  }

  const product = await getProductBySlug(data.productSlug);
  if (!product) {
    redirect(
      `/account/new?error=${encodeURIComponent(
        "Selected stationery product could not be found."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?reason=setup");
  }

  // Validate file uploads upfront (magic-byte + MIME + size) before inserting order
  const rawFiles = formData
    .getAll("files")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (rawFiles.length > MAX_UPLOAD_FILES) {
    redirect(
      `/account/new?product=${encodeURIComponent(product.slug)}&error=${encodeURIComponent(
        `You may upload up to ${MAX_UPLOAD_FILES} files per order.`
      )}`
    );
  }

  const validatedFiles: Array<{
    buffer: ArrayBuffer;
    detectedMime: string;
    safeName: string;
  }> = [];

  for (const file of rawFiles) {
    const validation = await validateUploadedFile(file, MAX_UPLOAD_BYTES);
    if (!validation.ok) {
      redirect(
        `/account/new?product=${encodeURIComponent(product.slug)}&error=${encodeURIComponent(
          validation.error
        )}`
      );
    }
    validatedFiles.push({
      buffer: validation.buffer,
      detectedMime: validation.detectedMime,
      safeName: buildSafeStorageFilename(file.name, validation.safeExtension),
    });
  }

  const pricing = calculateOrderPricing(
    product,
    rawOptionValues,
    data.deliveryMethod
  );
  const orderNumber = generateOrderNumber();

  // Upload validated files to private order-uploads bucket
  const uploadedAssetPaths: string[] = [];
  for (const item of validatedFiles) {
    const objectPath = `${user.id}/${orderNumber}/${Date.now()}-${item.safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("order-uploads")
      .upload(objectPath, item.buffer, {
        contentType: item.detectedMime,
        upsert: false,
      });

    if (uploadError) {
      logSecurityEvent("ORDER_UPLOAD_FAILED", {
        userId: user.id,
        orderNumber,
        code: uploadError.message,
      });
      if (uploadedAssetPaths.length > 0) {
        await supabase.storage.from("order-uploads").remove(uploadedAssetPaths);
      }
      redirect(
        `/account/new?product=${encodeURIComponent(product.slug)}&error=${encodeURIComponent(
          `Could not upload "${item.safeName}". Please try again.`
        )}`
      );
    }
    uploadedAssetPaths.push(objectPath);
  }

  // Resolve real UUID in public.products if available, else null
  let dbProductId: string | null = uuidSchema.safeParse(product.id).success
    ? product.id
    : null;
  if (!dbProductId) {
    const { data: productRow } = await supabase
      .from("products")
      .select("id")
      .eq("slug", product.slug)
      .maybeSingle();
    dbProductId = productRow?.id ?? null;
  }

  const deliveryAddress =
    data.deliveryMethod === "GLASGOW_COLLECTION"
      ? null
      : {
          line1: data.addressLine1 ?? "",
          city: data.city ?? "Glasgow",
          postcode: data.postcode ?? "",
        };

  const initialPaymentStatus =
    data.paymentMethod === "STRIPE_UPFRONT" ? "PENDING" : "AWAITING_APPROVAL";

  const { data: createdOrder, error: orderInsertError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      member_id: user.id,
      status: "RECEIVED",
      payment_method: data.paymentMethod,
      payment_status: initialPaymentStatus,
      delivery_method: data.deliveryMethod,
      subtotal_pence: pricing.subtotalPence,
      delivery_pence: pricing.deliveryPence,
      total_pence: pricing.totalPence,
      deceased_name: data.deceasedName,
      service_date: data.serviceDate || null,
      service_venue: data.serviceVenue || null,
      delivery_address: deliveryAddress,
      customer_notes: data.customerNotes || null,
    })
    .select("id, order_number, total_pence")
    .single();

  if (orderInsertError || !createdOrder) {
    logSecurityEvent("ORDER_INSERT_FAILED", {
      userId: user.id,
      orderNumber,
      code: orderInsertError?.code ?? "unknown",
    });
    if (uploadedAssetPaths.length > 0) {
      await supabase.storage.from("order-uploads").remove(uploadedAssetPaths);
    }
    redirect(
      `/account/new?product=${encodeURIComponent(product.slug)}&error=${encodeURIComponent(
        "Unable to save your order. Please try again."
      )}`
    );
  }

  const { error: itemInsertError } = await supabase.from("order_items").insert({
    order_id: createdOrder.id,
    product_id: dbProductId,
    product_name: product.name,
    quantity: pricing.quantityCount,
    selected_options: pricing.normalizedSelections,
    unit_price_pence: pricing.subtotalPence,
    line_total_pence: pricing.subtotalPence,
    uploaded_asset_paths: uploadedAssetPaths,
    custom_wording: data.customWording || null,
  });

  if (itemInsertError) {
    logSecurityEvent("ORDER_ITEM_INSERT_FAILED", {
      userId: user.id,
      orderId: createdOrder.id,
      code: itemInsertError.code,
    });
    redirect(
      `/account/orders/${createdOrder.id}?error=${encodeURIComponent(
        "Your order was created, but an item detail could not be saved. Please message our studio."
      )}`
    );
  }

  await recordGdprConsent({
    userId: user.id,
    email: profile.email || user.email || "",
    consentType: "PHOTO_UPLOAD",
    policyVersion: LEGAL_POLICY_VERSION,
    metadata: {
      orderId: createdOrder.id,
      orderNumber: createdOrder.order_number,
      uploadedFileCount: uploadedAssetPaths.length,
    },
  });

  revalidatePath("/account");

  if (data.paymentMethod === "STRIPE_UPFRONT") {
    if (!isStripeConfigured()) {
      redirect(`/account/orders/${createdOrder.id}?created=1&stripe=unconfigured`);
    }

    let checkoutUrl: string | null = null;
    try {
      const baseUrl = publicEnv.siteUrl.replace(/\/+$/, "");
      const session = await createStripeCheckoutSession({
        orderId: createdOrder.id,
        orderNumber: createdOrder.order_number,
        productTitle: product.name,
        totalPence: createdOrder.total_pence,
        customerEmail: profile.email || user.email,
        successUrl: `${baseUrl}/account/orders/${createdOrder.id}?payment=success`,
        cancelUrl: `${baseUrl}/account/orders/${createdOrder.id}?payment=cancelled`,
      });
      checkoutUrl = session.url;

      const adminClient = createSupabaseAdminClient();
      if (adminClient) {
        await adminClient
          .from("orders")
          .update({ stripe_session_id: session.id })
          .eq("id", createdOrder.id);
      }
    } catch {
      checkoutUrl = null;
    }

    if (checkoutUrl) {
      redirect(checkoutUrl);
    }
    redirect(`/account/orders/${createdOrder.id}?created=1&payment=cancelled`);
  }

  redirect(`/account/orders/${createdOrder.id}?created=1`);
}

export async function reviewProofAction(formData: FormData): Promise<void> {
  const { user, profile } = await requireRole("MEMBER", "/account");

  const parsed = reviewProofSchema.safeParse({
    orderId: formData.get("orderId"),
    proofId: formData.get("proofId"),
    decision: formData.get("decision"),
    memberFeedback: formData.get("memberFeedback") || undefined,
  });

  if (!parsed.success) {
    redirect("/account");
  }

  const { orderId, proofId, decision, memberFeedback } = parsed.data;

  if (decision === "REVISION_REQUESTED" && !memberFeedback) {
    redirect(
      `/account/orders/${orderId}?error=${encodeURIComponent(
        "Please describe the changes needed before requesting revisions."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?reason=setup");
  }

  const isStaff = hasRequiredRole(profile.role, "ADMIN");
  let orderQuery = supabase
    .from("orders")
    .select("id, member_id, status")
    .eq("id", orderId);
  if (!isStaff) {
    orderQuery = orderQuery.eq("member_id", user.id);
  }

  const { data: orderRow } = await orderQuery.maybeSingle();
  if (!orderRow) {
    redirect("/account");
  }

  const { error: updateError } = await supabase
    .from("order_proofs")
    .update({
      status: decision,
      member_feedback: memberFeedback || null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", proofId)
    .eq("order_id", orderId);

  if (updateError) {
    logSecurityEvent("PROOF_REVIEW_UPDATE_FAILED", {
      userId: user.id,
      orderId,
      proofId,
      code: updateError.code,
    });
    redirect(
      `/account/orders/${orderId}?error=${encodeURIComponent(
        "Unable to save your proof decision. Please refresh and try again."
      )}`
    );
  }

  // Also sync order status directly via service-role client if configured
  // (redundant safety alongside 002_proof_review_sync.sql trigger)
  const adminClient = createSupabaseAdminClient();
  if (adminClient) {
    const nextOrderStatus =
      decision === "APPROVED" ? "APPROVED" : "DESIGNING";
    await adminClient
      .from("orders")
      .update({ status: nextOrderStatus })
      .eq("id", orderId)
      .not("status", "in", "(PRINTING,READY_FOR_COLLECTION,DISPATCHED,COMPLETED,CANCELLED)");
  }

  revalidatePath("/account");
  revalidatePath(`/account/orders/${orderId}`);
  redirect(`/account/orders/${orderId}?proofUpdated=1`);
}

export async function sendOrderMessageAction(formData: FormData): Promise<void> {
  const { user, profile } = await requireRole("MEMBER", "/account");

  const parsed = sendMessageSchema.safeParse({
    orderId: formData.get("orderId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    const orderId = formData.get("orderId");
    const message =
      parsed.error.issues[0]?.message ?? "Please enter a message.";
    if (typeof orderId === "string" && uuidSchema.safeParse(orderId).success) {
      redirect(`/account/orders/${orderId}?error=${encodeURIComponent(message)}`);
    }
    redirect("/account");
  }

  const { orderId, body } = parsed.data;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?reason=setup");
  }

  const isStaff = hasRequiredRole(profile.role, "ADMIN");
  let orderQuery = supabase
    .from("orders")
    .select("id")
    .eq("id", orderId);
  if (!isStaff) {
    orderQuery = orderQuery.eq("member_id", user.id);
  }

  const { data: orderRow } = await orderQuery.maybeSingle();
  if (!orderRow) {
    redirect("/account");
  }

  const { error: insertError } = await supabase.from("order_messages").insert({
    order_id: orderId,
    sender_id: user.id,
    body,
  });

  if (insertError) {
    logSecurityEvent("ORDER_MESSAGE_INSERT_FAILED", {
      userId: user.id,
      orderId,
      code: insertError.code,
    });
    redirect(
      `/account/orders/${orderId}?error=${encodeURIComponent(
        "Unable to send your message right now. Please try again."
      )}`
    );
  }

  revalidatePath(`/account/orders/${orderId}`);
  redirect(`/account/orders/${orderId}#messages`);
}
