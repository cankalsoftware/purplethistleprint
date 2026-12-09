"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/rbac";
import { DEFAULT_SITE_SECTIONS } from "@/lib/cms/defaults";
import {
  buildSafeStorageFilename,
  generateSecureReference,
  isSafeCmsHref,
  logSecurityEvent,
  validateUploadedFile,
} from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_PROOF_BYTES = 15 * 1024 * 1024; // 15 MB

const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, "Platform is required.").max(40),
  label: z.string().trim().min(1, "Label is required.").max(60),
  url: z
    .string()
    .trim()
    .url("Each social link must be a valid URL (including https://).")
    .refine(
      (value) => value.startsWith("https://") || value.startsWith("http://"),
      "Social link URLs must start with https:// or http://"
    ),
});

const footerUpdateSchema = z.object({
  email: z.string().trim().email("Please enter a valid contact email."),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().min(2, "Address is required.").max(180),
  heritageNote: z.string().trim().max(220).default(""),
  subheading: z.string().trim().min(2, "Footer summary is required.").max(320),
  socialLinksJson: z.string().default("[]"),
});

const siteSectionSchema = z.object({
  sectionKey: z.string().trim().min(1).max(80),
  heading: z.string().trim().min(1, "Heading is required.").max(240),
  subheading: z.string().trim().max(600).default(""),
  ctaLabel: z.string().trim().max(80).optional(),
  ctaHref: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine(
      (value) => !value || isSafeCmsHref(value),
      "Primary CTA link must be a relative path (/...), section anchor (#...), or https:// URL."
    ),
  secondaryCtaLabel: z.string().trim().max(80).optional(),
  secondaryCtaHref: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine(
      (value) => !value || isSafeCmsHref(value),
      "Secondary CTA link must be a relative path (/...), section anchor (#...), or https:// URL."
    ),
  isVisible: z.boolean(),
  bodyJsonText: z.string().default("{}"),
});

const cmsPageSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2, "Title is required.").max(180),
  excerpt: z.string().trim().max(400).default(""),
  contentMd: z.string().trim().min(5, "Page content is required."),
  metaTitle: z.string().trim().max(180).optional(),
  metaDescription: z.string().trim().max(320).optional(),
  isPublished: z.boolean(),
});

const cmsPostSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2, "Guide title is required.").max(200),
  excerpt: z.string().trim().max(400).default(""),
  contentMd: z.string().trim().min(5, "Guide content is required."),
  isPublished: z.boolean(),
});

const productUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2, "Product name is required.").max(180),
  category: z.string().trim().min(2, "Category is required.").max(80),
  shortDescription: z.string().trim().min(4).max(320),
  description: z.string().trim().max(2000).default(""),
  basePricePence: z.coerce.number().int().min(0).max(10_000_000),
  turnaroundHours: z.coerce.number().int().min(1).max(720),
  badge: z.string().trim().max(40).optional(),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(50),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
});

const orderAdminUpdateSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "RECEIVED",
    "DESIGNING",
    "PROOF_READY",
    "APPROVED",
    "PRINTING",
    "READY_FOR_COLLECTION",
    "DISPATCHED",
    "COMPLETED",
    "CANCELLED",
  ]),
  paymentStatus: z.enum(["PENDING", "AWAITING_APPROVAL", "PAID", "REFUNDED"]),
});

const supportTicketSchema = z.object({
  subject: z.string().trim().min(3, "Subject is required.").max(180),
  category: z.enum([
    "DESIGN_CHANGE",
    "FRONTEND_ISSUE",
    "BACKEND_ISSUE",
    "FEATURE_REQUEST",
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  pageReference: z.string().trim().max(200).optional(),
  description: z.string().trim().min(10, "Please describe the issue or request.").max(5000),
});

const supportReplySchema = z.object({
  ticketId: z.string().uuid(),
  body: z.string().trim().min(1, "Please enter a reply.").max(4000),
});

const adminOrderMessageSchema = z.object({
  orderId: z.string().uuid(),
  body: z.string().trim().min(1, "Please enter a message.").max(2000),
});

function generateTicketNumber(): string {
  return generateSecureReference("TKT");
}

async function logAdminAudit(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
  if (error) {
    logSecurityEvent("AUDIT_LOG_INSERT_FAILED", {
      action,
      entityType,
      entityId,
      code: error.code,
    });
  }
}

export async function updateFooterSettingsAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/content");

  const parsed = footerUpdateSchema.safeParse({
    email: formData.get("email"),
    phone: formData.get("phone") || "",
    address: formData.get("address"),
    heritageNote: formData.get("heritageNote") || "",
    subheading: formData.get("subheading"),
    socialLinksJson: formData.get("socialLinksJson") || "[]",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the footer details.";
    redirect(`/admin/content?error=${encodeURIComponent(message)}#footer-social`);
  }

  let rawLinks: unknown;
  try {
    rawLinks = JSON.parse(parsed.data.socialLinksJson);
  } catch {
    redirect(
      `/admin/content?error=${encodeURIComponent("Invalid social links payload.")}#footer-social`
    );
  }

  const parsedLinks = z
    .array(socialLinkSchema)
    .max(12, "Maximum of 12 social links allowed.")
    .safeParse(rawLinks);

  if (!parsedLinks.success) {
    const message =
      parsedLinks.error.issues[0]?.message ??
      "Please check your social link URLs.";
    redirect(`/admin/content?error=${encodeURIComponent(message)}#footer-social`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin/content?error=${encodeURIComponent(
        "Supabase must be configured before saving live CMS updates."
      )}#footer-social`
    );
  }

  const { data: existingSection } = await supabase
    .from("site_sections")
    .select("body_json, title, heading, sort_order, is_visible")
    .eq("section_key", "footer")
    .maybeSingle();

  const existingBody =
    existingSection?.body_json &&
    typeof existingSection.body_json === "object" &&
    !Array.isArray(existingSection.body_json)
      ? (existingSection.body_json as Record<string, unknown>)
      : {};

  const nextBody: Record<string, unknown> = {
    ...existingBody,
    email: parsed.data.email,
    phone: parsed.data.phone,
    address: parsed.data.address,
    heritageNote: parsed.data.heritageNote,
    socialLinks: parsedLinks.data,
  };
  delete nextBody.legacyNote;

  const fallbackFooter = DEFAULT_SITE_SECTIONS.footer;

  const { error: upsertError } = await supabase.from("site_sections").upsert(
    {
      section_key: "footer",
      page_slug: "home",
      title: existingSection?.title || fallbackFooter.title,
      heading: existingSection?.heading || fallbackFooter.heading,
      subheading: parsed.data.subheading,
      body_json: nextBody,
      sort_order: existingSection?.sort_order ?? fallbackFooter.sort_order,
      is_visible: existingSection?.is_visible ?? true,
      updated_by: user.id,
    },
    { onConflict: "section_key" }
  );

  if (upsertError) {
    redirect(
      `/admin/content?error=${encodeURIComponent(upsertError.message)}#footer-social`
    );
  }

  await logAdminAudit(user.id, "UPDATE_FOOTER_SOCIAL", "site_sections", "footer");

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/content");
  redirect("/admin/content?section=footer&saved=footer#footer-social");
}

export async function updateSiteSectionAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/content");

  const parsed = siteSectionSchema.safeParse({
    sectionKey: formData.get("sectionKey"),
    heading: formData.get("heading"),
    subheading: formData.get("subheading") || "",
    ctaLabel: formData.get("ctaLabel") || undefined,
    ctaHref: formData.get("ctaHref") || undefined,
    secondaryCtaLabel: formData.get("secondaryCtaLabel") || undefined,
    secondaryCtaHref: formData.get("secondaryCtaHref") || undefined,
    isVisible: formData.get("isVisible") === "on",
    bodyJsonText: formData.get("bodyJsonText") || "{}",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the section fields.";
    redirect(
      `/admin/content?section=${encodeURIComponent(
        String(formData.get("sectionKey") || "hero")
      )}&error=${encodeURIComponent(message)}`
    );
  }

  let parsedBodyJson: Record<string, unknown>;
  try {
    const candidate = JSON.parse(parsed.data.bodyJsonText) as unknown;
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      throw new Error("Body JSON must be an object.");
    }
    parsedBodyJson = candidate as Record<string, unknown>;
  } catch {
    redirect(
      `/admin/content?section=${encodeURIComponent(
        parsed.data.sectionKey
      )}&error=${encodeURIComponent("Structured Body JSON must be a valid JSON object.")}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin/content?error=${encodeURIComponent(
        "Supabase must be configured before saving live CMS updates."
      )}`
    );
  }

  const fallback = DEFAULT_SITE_SECTIONS[parsed.data.sectionKey];

  const { error } = await supabase.from("site_sections").upsert(
    {
      section_key: parsed.data.sectionKey,
      page_slug: "home",
      title: fallback?.title || parsed.data.sectionKey,
      heading: parsed.data.heading,
      subheading: parsed.data.subheading,
      body_json: parsedBodyJson,
      cta_label: parsed.data.ctaLabel || null,
      cta_href: parsed.data.ctaHref || null,
      secondary_cta_label: parsed.data.secondaryCtaLabel || null,
      secondary_cta_href: parsed.data.secondaryCtaHref || null,
      sort_order: fallback?.sort_order ?? 50,
      is_visible: parsed.data.isVisible,
      updated_by: user.id,
    },
    { onConflict: "section_key" }
  );

  if (error) {
    redirect(
      `/admin/content?section=${encodeURIComponent(
        parsed.data.sectionKey
      )}&error=${encodeURIComponent(error.message)}`
    );
  }

  await logAdminAudit(
    user.id,
    "UPDATE_SITE_SECTION",
    "site_sections",
    parsed.data.sectionKey
  );

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/content");
  redirect(
    `/admin/content?section=${encodeURIComponent(
      parsed.data.sectionKey
    )}&saved=section`
  );
}

export async function upsertCmsPageAction(formData: FormData): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/pages");

  const parsed = cmsPageSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || "",
    contentMd: formData.get("contentMd"),
    metaTitle: formData.get("metaTitle") || undefined,
    metaDescription: formData.get("metaDescription") || undefined,
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the CMS page fields.";
    redirect(`/admin/pages?tab=pages&error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/admin/pages?tab=pages&error=${encodeURIComponent("Supabase not configured.")}`);
  }

  const { error } = await supabase.from("pages").upsert(
    {
      slug: parsed.data.slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content_md: parsed.data.contentMd,
      meta_title: parsed.data.metaTitle || null,
      meta_description: parsed.data.metaDescription || null,
      is_published: parsed.data.isPublished,
      updated_by: user.id,
    },
    { onConflict: "slug" }
  );

  if (error) {
    redirect(`/admin/pages?tab=pages&error=${encodeURIComponent(error.message)}`);
  }

  await logAdminAudit(user.id, "UPSERT_CMS_PAGE", "pages", parsed.data.slug);

  revalidatePath(`/info/${parsed.data.slug}`);
  revalidatePath("/admin/pages");
  redirect(
    `/admin/pages?tab=pages&slug=${encodeURIComponent(
      parsed.data.slug
    )}&saved=page`
  );
}

export async function upsertCmsPostAction(formData: FormData): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/pages");

  const parsed = cmsPostSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || "",
    contentMd: formData.get("contentMd"),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the guide fields.";
    redirect(`/admin/pages?tab=posts&error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/admin/pages?tab=posts&error=${encodeURIComponent("Supabase not configured.")}`);
  }

  const { error } = await supabase.from("posts").upsert(
    {
      slug: parsed.data.slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content_md: parsed.data.contentMd,
      is_published: parsed.data.isPublished,
      published_at: parsed.data.isPublished ? new Date().toISOString() : null,
      author_id: user.id,
    },
    { onConflict: "slug" }
  );

  if (error) {
    redirect(`/admin/pages?tab=posts&error=${encodeURIComponent(error.message)}`);
  }

  await logAdminAudit(user.id, "UPSERT_CMS_POST", "posts", parsed.data.slug);

  revalidatePath("/guides");
  revalidatePath(`/guides/${parsed.data.slug}`);
  revalidatePath("/admin/pages");
  redirect(
    `/admin/pages?tab=posts&post=${encodeURIComponent(
      parsed.data.slug
    )}&saved=post`
  );
}

export async function upsertProductAction(formData: FormData): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/products");

  const parsed = productUpsertSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    category: formData.get("category"),
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description") || "",
    basePricePence: formData.get("basePricePence") || 0,
    turnaroundHours: formData.get("turnaroundHours") || 24,
    badge: formData.get("badge") || undefined,
    sortOrder: formData.get("sortOrder") || 50,
    isFeatured: formData.get("isFeatured") === "on",
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the product fields.";
    redirect(`/admin/products?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/admin/products?error=${encodeURIComponent("Supabase not configured.")}`);
  }

  const { error } = await supabase.from("products").upsert(
    {
      slug: parsed.data.slug,
      name: parsed.data.name,
      category: parsed.data.category,
      short_description: parsed.data.shortDescription,
      description: parsed.data.description,
      base_price_pence: parsed.data.basePricePence,
      turnaround_hours: parsed.data.turnaroundHours,
      badge: parsed.data.badge || null,
      sort_order: parsed.data.sortOrder,
      is_featured: parsed.data.isFeatured,
      is_active: parsed.data.isActive,
    },
    { onConflict: "slug" }
  );

  if (error) {
    redirect(`/admin/products?error=${encodeURIComponent(error.message)}`);
  }

  await logAdminAudit(user.id, "UPSERT_PRODUCT", "products", parsed.data.slug);

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${parsed.data.slug}`);
  revalidatePath("/admin/products");
  redirect(
    `/admin/products?slug=${encodeURIComponent(parsed.data.slug)}&saved=product`
  );
}

export async function updateOrderAdminAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/orders");

  const parsed = orderAdminUpdateSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    paymentStatus: formData.get("paymentStatus"),
  });

  if (!parsed.success) {
    redirect("/admin/orders");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin/orders/${parsed.data.orderId}?error=${encodeURIComponent(
        "Supabase not configured."
      )}`
    );
  }

  const { error } = await supabase
    .from("orders")
    .update({
      status: parsed.data.status,
      payment_status: parsed.data.paymentStatus,
    })
    .eq("id", parsed.data.orderId);

  if (error) {
    redirect(
      `/admin/orders/${parsed.data.orderId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  await logAdminAudit(user.id, "UPDATE_ORDER_STATUS", "orders", parsed.data.orderId, {
    status: parsed.data.status,
    payment_status: parsed.data.paymentStatus,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath("/account");
  revalidatePath(`/account/orders/${parsed.data.orderId}`);
  redirect(`/admin/orders/${parsed.data.orderId}?saved=status`);
}

export async function uploadOrderProofAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/orders");

  const orderId = String(formData.get("orderId") || "");
  const notes = String(formData.get("notes") || "").trim();
  const proofFile = formData.get("proofFile");

  if (!z.string().uuid().safeParse(orderId).success) {
    redirect("/admin/orders");
  }

  if (!(proofFile instanceof File) || proofFile.size === 0) {
    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent(
        "Please select a PDF or image proof file to upload."
      )}`
    );
  }

  const validatedProof = await validateUploadedFile(proofFile, MAX_PROOF_BYTES);
  if (!validatedProof.ok) {
    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent(validatedProof.error)}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent("Supabase not configured.")}`
    );
  }

  const { data: orderRow, error: orderError } = await supabase
    .from("orders")
    .select("id, member_id")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError || !orderRow) {
    redirect("/admin/orders");
  }

  const { data: latestProof } = await supabase
    .from("order_proofs")
    .select("version_number")
    .eq("order_id", orderId)
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextVersion = (latestProof?.version_number ?? 0) + 1;
  const safeProofName = buildSafeStorageFilename(
    proofFile.name,
    validatedProof.safeExtension
  );
  // Path prefix <member_id>/ matches RLS policy order_proofs_owner_or_admin_read
  const filePath = `${orderRow.member_id}/${orderRow.id}/proof-v${nextVersion}-${Date.now()}-${safeProofName}`;

  const { error: uploadError } = await supabase.storage
    .from("order-proofs")
    .upload(filePath, validatedProof.buffer, {
      contentType: validatedProof.detectedMime,
      upsert: false,
    });

  if (uploadError) {
    logSecurityEvent("ADMIN_PROOF_UPLOAD_FAILED", {
      userId: user.id,
      orderId,
      code: uploadError.message,
    });
    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent(
        "Proof upload failed. Please try again."
      )}`
    );
  }

  const { error: insertProofError } = await supabase
    .from("order_proofs")
    .insert({
      order_id: orderId,
      version_number: nextVersion,
      file_path: filePath,
      notes: notes || null,
      status: "PENDING_REVIEW",
      uploaded_by: user.id,
    });

  if (insertProofError) {
    logSecurityEvent("ADMIN_PROOF_INSERT_FAILED", {
      userId: user.id,
      orderId,
      code: insertProofError.code,
    });
    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent("Unable to record proof details.")}`
    );
  }

  const { error: orderStatusError } = await supabase
    .from("orders")
    .update({ status: "PROOF_READY" })
    .eq("id", orderId);

  if (orderStatusError) {
    logSecurityEvent("ADMIN_ORDER_PROOF_STATUS_FAILED", {
      userId: user.id,
      orderId,
      code: orderStatusError.code,
    });
  }

  await logAdminAudit(user.id, "UPLOAD_ORDER_PROOF", "order_proofs", orderId, {
    version_number: nextVersion,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/account");
  revalidatePath(`/account/orders/${orderId}`);
  redirect(`/admin/orders/${orderId}?saved=proof`);
}

export async function sendAdminOrderReplyAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/orders");

  const parsed = adminOrderMessageSchema.safeParse({
    orderId: formData.get("orderId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    const orderId = String(formData.get("orderId") || "");
    if (z.string().uuid().safeParse(orderId).success) {
      redirect(
        `/admin/orders/${orderId}?error=${encodeURIComponent(
          parsed.error.issues[0]?.message ?? "Please enter a reply."
        )}#messages`
      );
    }
    redirect("/admin/orders");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/admin/orders/${parsed.data.orderId}?error=Supabase+not+configured`);
  }

  const { error } = await supabase.from("order_messages").insert({
    order_id: parsed.data.orderId,
    sender_id: user.id,
    body: parsed.data.body,
  });

  if (error) {
    redirect(
      `/admin/orders/${parsed.data.orderId}?error=${encodeURIComponent(error.message)}#messages`
    );
  }

  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath(`/account/orders/${parsed.data.orderId}`);
  redirect(`/admin/orders/${parsed.data.orderId}#messages`);
}

export async function createSupportTicketAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/support");

  const parsed = supportTicketSchema.safeParse({
    subject: formData.get("subject"),
    category: formData.get("category"),
    priority: formData.get("priority"),
    pageReference: formData.get("pageReference") || undefined,
    description: formData.get("description"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check your ticket details.";
    redirect(`/admin/support?error=${encodeURIComponent(message)}`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/admin/support?error=${encodeURIComponent("Supabase not configured.")}`
    );
  }

  const ticketNumber = generateTicketNumber();
  const screenshotPaths: string[] = [];
  const screenshot = formData.get("screenshot");

  if (screenshot instanceof File && screenshot.size > 0) {
    const validatedScreenshot = await validateUploadedFile(
      screenshot,
      10 * 1024 * 1024
    );
    if (!validatedScreenshot.ok) {
      redirect(
        `/admin/support?error=${encodeURIComponent(validatedScreenshot.error)}`
      );
    }

    const safeName = buildSafeStorageFilename(
      screenshot.name,
      validatedScreenshot.safeExtension
    );
    const path = `${user.id}/${ticketNumber}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("support-attachments")
      .upload(path, validatedScreenshot.buffer, {
        contentType: validatedScreenshot.detectedMime,
        upsert: false,
      });

    if (uploadError) {
      logSecurityEvent("SUPPORT_ATTACHMENT_UPLOAD_FAILED", {
        userId: user.id,
        ticketNumber,
        code: uploadError.message,
      });
      redirect(
        `/admin/support?error=${encodeURIComponent("Unable to upload attachment. Please try again.")}`
      );
    }
    screenshotPaths.push(path);
  }

  const { data: created, error } = await supabase
    .from("support_tickets")
    .insert({
      ticket_number: ticketNumber,
      created_by: user.id,
      subject: parsed.data.subject,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
      status: "OPEN",
      page_reference: parsed.data.pageReference || null,
      screenshot_paths: screenshotPaths,
    })
    .select("id")
    .single();

  if (error || !created) {
    redirect(
      `/admin/support?error=${encodeURIComponent(
        error?.message ?? "Unable to submit support ticket."
      )}`
    );
  }

  await logAdminAudit(
    user.id,
    "CREATE_SUPPORT_TICKET",
    "support_tickets",
    created.id,
    { ticket_number: ticketNumber, category: parsed.data.category }
  );

  revalidatePath("/admin");
  revalidatePath("/admin/support");
  redirect(`/admin/support/${created.id}?created=1`);
}

export async function replySupportTicketAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("ADMIN", "/admin/support");

  const parsed = supportReplySchema.safeParse({
    ticketId: formData.get("ticketId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    const ticketId = String(formData.get("ticketId") || "");
    if (z.string().uuid().safeParse(ticketId).success) {
      redirect(
        `/admin/support/${ticketId}?error=${encodeURIComponent(
          parsed.error.issues[0]?.message ?? "Please enter a reply."
        )}`
      );
    }
    redirect("/admin/support");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(`/admin/support/${parsed.data.ticketId}?error=Supabase+not+configured`);
  }

  const { error } = await supabase.from("ticket_messages").insert({
    ticket_id: parsed.data.ticketId,
    sender_id: user.id,
    body: parsed.data.body,
  });

  if (error) {
    redirect(
      `/admin/support/${parsed.data.ticketId}?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath(`/admin/support/${parsed.data.ticketId}`);
  redirect(`/admin/support/${parsed.data.ticketId}?replied=1`);
}
