"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/rbac";
import {
  isSmtpConfigured,
  sendAccountDeletionConfirmationEmail,
} from "@/lib/email/smtp";
import { publicEnv } from "@/lib/env";
import {
  generateDeletionToken,
  generateErasureReferenceCode,
  hashEmail,
  hashToken,
  maskEmail,
  normalizeEmail,
} from "@/lib/legal/gdpr";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const requestDeletionSchema = z.object({
  confirmEmail: z.string().trim().email("Please enter your account email address."),
  acknowledgePermanent: z.literal("on", {
    error:
      "Please confirm you understand account and photo erasure is permanent.",
  }),
});

export async function requestAccountDeletionAction(
  formData: FormData
): Promise<void> {
  const { user, profile } = await requireRole("MEMBER", "/account/privacy");

  if (profile.role !== "MEMBER") {
    redirect(
      `/account/privacy?error=${encodeURIComponent(
        "Studio Staff and Super Admin accounts cannot self-delete here. Please manage staff roles via /super-admin/users."
      )}`
    );
  }

  const parsed = requestDeletionSchema.safeParse({
    confirmEmail: formData.get("confirmEmail"),
    acknowledgePermanent: formData.get("acknowledgePermanent"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please complete the confirmation fields.";
    redirect(`/account/privacy?error=${encodeURIComponent(message)}`);
  }

  const accountEmail = normalizeEmail(profile.email || user.email || "");
  if (!accountEmail || normalizeEmail(parsed.data.confirmEmail) !== accountEmail) {
    redirect(
      `/account/privacy?error=${encodeURIComponent(
        "The email entered does not match your signed-in account email address."
      )}`
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    redirect(
      `/account/privacy?error=${encodeURIComponent(
        "SUPABASE_SERVICE_ROLE_KEY is required on the server to process verified account erasure."
      )}`
    );
  }

  if (!isSmtpConfigured()) {
    redirect(
      `/account/privacy?error=${encodeURIComponent(
        "SMTP email settings (SMTP_HOST, SMTP_USER, SMTP_PASS) must be configured in .env.local to send your email confirmation link."
      )}`
    );
  }

  // Expire/cancel any prior unconfirmed requests for this user so only the latest link is valid
  await admin
    .from("account_deletion_requests")
    .update({ status: "CANCELLED", token_hash: null })
    .eq("user_id", user.id)
    .eq("status", "PENDING_EMAIL_CONFIRMATION");

  const rawToken = generateDeletionToken();
  const tokenHash = hashToken(rawToken);
  const referenceCode = generateErasureReferenceCode();
  const expiresAtIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const { data: inserted, error: insertError } = await admin
    .from("account_deletion_requests")
    .insert({
      reference_code: referenceCode,
      user_id: user.id,
      email_sha256: hashEmail(accountEmail),
      email_masked: maskEmail(accountEmail),
      token_hash: tokenHash,
      status: "PENDING_EMAIL_CONFIRMATION",
      token_expires_at: expiresAtIso,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    redirect(
      `/account/privacy?error=${encodeURIComponent(
        "Unable to initiate erasure request. Please confirm SQL migration 004_gdpr_legal_compliance.sql has been executed."
      )}`
    );
  }

  const baseUrl = publicEnv.siteUrl.replace(/\/+$/, "");
  const confirmUrl = `${baseUrl}/legal/confirm-deletion?token=${encodeURIComponent(
    rawToken
  )}`;

  const mailResult = await sendAccountDeletionConfirmationEmail({
    to: accountEmail,
    fullName: profile.full_name,
    confirmUrl,
    referenceCode,
    expiresHours: 24,
  });

  if (!mailResult.ok) {
    await admin
      .from("account_deletion_requests")
      .update({ status: "CANCELLED", token_hash: null })
      .eq("id", inserted.id);

    redirect(
      `/account/privacy?error=${encodeURIComponent(
        `Could not send confirmation email via SMTP: ${mailResult.error}`
      )}`
    );
  }

  revalidatePath("/account/privacy");
  redirect(`/account/privacy?sent=1&ref=${encodeURIComponent(referenceCode)}`);
}

export async function cancelAccountDeletionAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("MEMBER", "/account/privacy");
  const requestId = formData.get("requestId");

  if (typeof requestId !== "string" || !z.string().uuid().safeParse(requestId).success) {
    redirect("/account/privacy?error=Invalid+request+ID.");
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    redirect("/account/privacy?error=Server+admin+client+unavailable.");
  }

  await admin
    .from("account_deletion_requests")
    .update({ status: "CANCELLED", token_hash: null })
    .eq("id", requestId)
    .eq("user_id", user.id)
    .eq("status", "PENDING_EMAIL_CONFIRMATION");

  revalidatePath("/account/privacy");
  redirect("/account/privacy?cancelled=1");
}
