"use server";

import { redirect } from "next/navigation";
import { sendAccountDeletionCompletedEmail } from "@/lib/email/smtp";
import { hashToken } from "@/lib/legal/gdpr";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function removeStoragePathsInChunks(
  admin: NonNullable<ReturnType<typeof createSupabaseAdminClient>>,
  bucket: string,
  paths: string[]
) {
  const uniquePaths = Array.from(
    new Set(paths.map((p) => p.trim()).filter((p) => p.length > 0))
  );
  for (let i = 0; i < uniquePaths.length; i += 100) {
    const chunk = uniquePaths.slice(i, i + 100);
    await admin.storage.from(bucket).remove(chunk);
  }
}

export async function confirmAccountDeletionAction(
  formData: FormData
): Promise<void> {
  const rawToken = formData.get("token");
  if (typeof rawToken !== "string" || !rawToken.trim()) {
    redirect(
      "/legal/confirm-deletion?error=Missing+or+invalid+confirmation+token."
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    redirect(
      "/legal/confirm-deletion?error=Server+configuration+unavailable+to+complete+erasure."
    );
  }

  const tokenHash = hashToken(rawToken);
  const { data: deletionReq, error: lookupError } = await admin
    .from("account_deletion_requests")
    .select(
      "id, reference_code, user_id, email_masked, status, token_expires_at"
    )
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (lookupError || !deletionReq) {
    redirect(
      "/legal/confirm-deletion?error=This+deletion+link+is+invalid+or+has+already+been+used."
    );
  }

  if (deletionReq.status !== "PENDING_EMAIL_CONFIRMATION") {
    redirect(
      `/legal/confirm-deletion?error=${encodeURIComponent(
        `This request is already marked ${deletionReq.status}.`
      )}`
    );
  }

  if (new Date(deletionReq.token_expires_at).getTime() <= Date.now()) {
    await admin
      .from("account_deletion_requests")
      .update({ status: "EXPIRED", token_hash: null })
      .eq("id", deletionReq.id);

    redirect(
      "/legal/confirm-deletion?error=This+confirmation+link+has+expired.+Please+request+a+new+link+from+My+Account+%E2%86%92+Privacy+%26+Data."
    );
  }

  const targetUserId = deletionReq.user_id as string | null;
  if (!targetUserId) {
    redirect(
      "/legal/confirm-deletion?error=No+account+associated+with+this+request."
    );
  }

  // Guard staff roles just in case
  const { data: targetProfile } = await admin
    .from("profiles")
    .select("role, email")
    .eq("id", targetUserId)
    .maybeSingle();

  if (targetProfile?.role && targetProfile.role !== "MEMBER") {
    redirect(
      "/legal/confirm-deletion?error=Staff+accounts+must+be+managed+inside+Super+Admin."
    );
  }

  let recipientEmail = targetProfile?.email ?? "";
  if (!recipientEmail) {
    const { data: authUserRes } = await admin.auth.admin.getUserById(targetUserId);
    recipientEmail = authUserRes?.user?.email ?? "";
  }

  // 1. Gather orders and all private Storage paths before cascading delete
  const { data: ordersRows } = await admin
    .from("orders")
    .select("id")
    .eq("member_id", targetUserId);

  const orderIds = (ordersRows ?? []).map((o) => o.id as string);
  const uploadPaths: string[] = [];
  const proofPaths: string[] = [];

  if (orderIds.length > 0) {
    const [itemsRes, proofsRes, messagesRes] = await Promise.all([
      admin
        .from("order_items")
        .select("uploaded_asset_paths")
        .in("order_id", orderIds),
      admin.from("order_proofs").select("file_path").in("order_id", orderIds),
      admin
        .from("order_messages")
        .select("attachment_paths")
        .in("order_id", orderIds),
    ]);

    for (const row of itemsRes.data ?? []) {
      if (Array.isArray(row.uploaded_asset_paths)) {
        for (const path of row.uploaded_asset_paths) {
          if (typeof path === "string") uploadPaths.push(path);
        }
      }
    }

    for (const row of messagesRes.data ?? []) {
      if (Array.isArray(row.attachment_paths)) {
        for (const path of row.attachment_paths) {
          if (typeof path === "string") uploadPaths.push(path);
        }
      }
    }

    for (const row of proofsRes.data ?? []) {
      if (typeof row.file_path === "string") {
        proofPaths.push(row.file_path);
      }
    }

    await Promise.all([
      removeStoragePathsInChunks(admin, "order-uploads", uploadPaths),
      removeStoragePathsInChunks(admin, "order-proofs", proofPaths),
    ]);

    // 2. Delete all member orders (cascades items, proofs, messages)
    const { error: ordersDeleteError } = await admin
      .from("orders")
      .delete()
      .eq("member_id", targetUserId);

    if (ordersDeleteError) {
      redirect(
        "/legal/confirm-deletion?error=Could+not+remove+all+order+records.+Please+contact+sales@purplethistleprint.com."
      );
    }
  }

  // 3. Delete Supabase Auth user (cascades public.profiles)
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(targetUserId);
  if (deleteUserError) {
    redirect(
      `/legal/confirm-deletion?error=${encodeURIComponent(
        `Could not remove auth account: ${deleteUserError.message}`
      )}`
    );
  }

  // 4. Decouple any consent records from deleted auth UUID (keep hashed/masked 12m proof)
  await admin
    .from("gdpr_consent_records")
    .update({ user_id: null })
    .eq("user_id", targetUserId);

  const now = new Date();
  const completedAtIso = now.toISOString();
  const retainUntilIso = new Date(
    now.getTime() + 365 * 24 * 60 * 60 * 1000
  ).toISOString();

  const erasedSummary = {
    orders: orderIds.length,
    uploadFiles: uploadPaths.length,
    proofFiles: proofPaths.length,
  };

  // 5. Persist 12-month erasure confirmation proof without raw email or token
  await admin
    .from("account_deletion_requests")
    .update({
      status: "CONFIRMED_AND_ERASED",
      user_id: null,
      token_hash: null,
      confirmed_at: completedAtIso,
      erasure_completed_at: completedAtIso,
      erased_summary: erasedSummary,
      retain_until: retainUntilIso,
    })
    .eq("id", deletionReq.id);

  // 6. Log non-PII event to audit_logs
  await admin.from("audit_logs").insert({
    actor_id: null,
    action: "GDPR_ACCOUNT_ERASED",
    entity_type: "account_deletion_request",
    entity_id: deletionReq.reference_code,
    metadata: {
      referenceCode: deletionReq.reference_code,
      emailMasked: deletionReq.email_masked,
      retainUntil: retainUntilIso,
      ...erasedSummary,
    },
  });

  // 7. Send final email receipt (best-effort; erasure has already completed)
  if (recipientEmail) {
    await sendAccountDeletionCompletedEmail({
      to: recipientEmail,
      referenceCode: deletionReq.reference_code,
      completedAtIso,
      erasedSummary,
    });
  }

  // 8. Clear active browser session cookies
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  redirect(
    `/legal/confirm-deletion?completed=1&ref=${encodeURIComponent(
      deletionReq.reference_code
    )}`
  );
}
