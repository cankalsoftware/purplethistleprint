"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/rbac";
import { DEFAULT_SITE_SECTIONS } from "@/lib/cms/defaults";
import { logSecurityEvent } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const updateUserRoleSchema = z.object({
  targetUserId: z.string().uuid("Invalid user ID."),
  role: z.enum(["MEMBER", "ADMIN", "SUPER_ADMIN"]),
});

const updateTicketStatusSchema = z.object({
  ticketId: z.string().uuid("Invalid ticket ID."),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  assignToMe: z.boolean(),
});

const replyTicketSchema = z.object({
  ticketId: z.string().uuid("Invalid ticket ID."),
  body: z.string().trim().min(1, "Please enter a reply.").max(4000),
  nextStatus: z.enum(["", "IN_PROGRESS", "RESOLVED"]).optional(),
});

async function logSuperAdminAudit(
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

export async function updateUserRoleAction(formData: FormData): Promise<void> {
  const { user } = await requireRole("SUPER_ADMIN", "/super-admin/users");

  const parsed = updateUserRoleSchema.safeParse({
    targetUserId: formData.get("targetUserId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    redirect(
      `/super-admin/users?error=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Invalid role update request."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/super-admin/users?error=${encodeURIComponent("Supabase not configured.")}`
    );
  }

  const { targetUserId, role } = parsed.data;

  // Prevent demoting the last SUPER_ADMIN account to avoid platform lockout
  if (targetUserId === user.id && role !== "SUPER_ADMIN") {
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "SUPER_ADMIN");

    if ((count ?? 0) <= 1) {
      redirect(
        `/super-admin/users?error=${encodeURIComponent(
          "Cannot demote the only remaining SUPER_ADMIN account."
        )}`
      );
    }
  }

  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("id, email, role")
    .eq("id", targetUserId)
    .maybeSingle();

  if (!targetProfile) {
    redirect(
      `/super-admin/users?error=${encodeURIComponent("User profile not found.")}`
    );
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", targetUserId);

  if (error) {
    redirect(
      `/super-admin/users?error=${encodeURIComponent(error.message)}`
    );
  }

  await logSuperAdminAudit(user.id, "UPDATE_USER_ROLE", "profiles", targetUserId, {
    target_email: targetProfile.email,
    previous_role: targetProfile.role,
    new_role: role,
  });

  revalidatePath("/super-admin");
  revalidatePath("/super-admin/users");
  revalidatePath("/super-admin/audit");
  redirect("/super-admin/users?saved=role");
}

export async function updateSupportTicketStatusAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("SUPER_ADMIN", "/super-admin/tickets");

  const parsed = updateTicketStatusSchema.safeParse({
    ticketId: formData.get("ticketId"),
    status: formData.get("status"),
    priority: formData.get("priority"),
    assignToMe: formData.get("assignToMe") === "on",
  });

  if (!parsed.success) {
    redirect("/super-admin/tickets");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/super-admin/tickets/${parsed.data.ticketId}?error=${encodeURIComponent(
        "Supabase not configured."
      )}`
    );
  }

  const updatePayload: {
    status: string;
    priority: string;
    assigned_to?: string;
  } = {
    status: parsed.data.status,
    priority: parsed.data.priority,
  };
  if (parsed.data.assignToMe) {
    updatePayload.assigned_to = user.id;
  }

  const { error } = await supabase
    .from("support_tickets")
    .update(updatePayload)
    .eq("id", parsed.data.ticketId);

  if (error) {
    redirect(
      `/super-admin/tickets/${parsed.data.ticketId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  await logSuperAdminAudit(
    user.id,
    "UPDATE_SUPPORT_TICKET",
    "support_tickets",
    parsed.data.ticketId,
    {
      status: parsed.data.status,
      priority: parsed.data.priority,
      assigned: parsed.data.assignToMe,
    }
  );

  revalidatePath("/super-admin");
  revalidatePath("/super-admin/tickets");
  revalidatePath(`/super-admin/tickets/${parsed.data.ticketId}`);
  revalidatePath("/super-admin/audit");
  revalidatePath("/admin");
  revalidatePath("/admin/support");
  revalidatePath(`/admin/support/${parsed.data.ticketId}`);
  redirect(`/super-admin/tickets/${parsed.data.ticketId}?saved=status`);
}

export async function replySuperAdminTicketAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("SUPER_ADMIN", "/super-admin/tickets");

  const parsed = replyTicketSchema.safeParse({
    ticketId: formData.get("ticketId"),
    body: formData.get("body"),
    nextStatus: (formData.get("nextStatus") as string | null) || "",
  });

  if (!parsed.success) {
    const ticketId = String(formData.get("ticketId") || "");
    if (z.string().uuid().safeParse(ticketId).success) {
      redirect(
        `/super-admin/tickets/${ticketId}?error=${encodeURIComponent(
          parsed.error.issues[0]?.message ?? "Please enter a reply."
        )}`
      );
    }
    redirect("/super-admin/tickets");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/super-admin/tickets/${parsed.data.ticketId}?error=${encodeURIComponent(
        "Supabase not configured."
      )}`
    );
  }

  const { error: msgError } = await supabase.from("ticket_messages").insert({
    ticket_id: parsed.data.ticketId,
    sender_id: user.id,
    body: parsed.data.body,
  });

  if (msgError) {
    redirect(
      `/super-admin/tickets/${parsed.data.ticketId}?error=${encodeURIComponent(
        msgError.message
      )}`
    );
  }

  if (
    parsed.data.nextStatus === "IN_PROGRESS" ||
    parsed.data.nextStatus === "RESOLVED"
  ) {
    const { error: statusUpdateError } = await supabase
      .from("support_tickets")
      .update({
        status: parsed.data.nextStatus,
        assigned_to: user.id,
      })
      .eq("id", parsed.data.ticketId);

    if (statusUpdateError) {
      logSecurityEvent("SUPPORT_TICKET_STATUS_SYNC_FAILED", {
        ticketId: parsed.data.ticketId,
        code: statusUpdateError.code,
      });
    }
  }

  await logSuperAdminAudit(
    user.id,
    "REPLY_SUPPORT_TICKET",
    "support_tickets",
    parsed.data.ticketId,
    { next_status: parsed.data.nextStatus || null }
  );

  revalidatePath("/super-admin");
  revalidatePath("/super-admin/tickets");
  revalidatePath(`/super-admin/tickets/${parsed.data.ticketId}`);
  revalidatePath("/super-admin/audit");
  revalidatePath("/admin");
  revalidatePath("/admin/support");
  revalidatePath(`/admin/support/${parsed.data.ticketId}`);
  redirect(`/super-admin/tickets/${parsed.data.ticketId}?replied=1`);
}

export async function toggleAdminPortalCardAction(
  formData: FormData
): Promise<void> {
  const { user } = await requireRole("SUPER_ADMIN", "/super-admin/env");

  const nextVisible = formData.get("nextVisible") === "true";

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      `/super-admin/env?error=${encodeURIComponent("Supabase not configured.")}`
    );
  }

  const { data: existing } = await supabase
    .from("site_sections")
    .select(
      "title, heading, subheading, body_json, cta_label, cta_href, secondary_cta_label, secondary_cta_href, sort_order"
    )
    .eq("section_key", "admin_portal_card")
    .maybeSingle();

  const fallback = DEFAULT_SITE_SECTIONS.admin_portal_card;

  const { error } = await supabase.from("site_sections").upsert(
    {
      section_key: "admin_portal_card",
      page_slug: "home",
      title: existing?.title || fallback.title,
      heading: existing?.heading || fallback.heading,
      subheading: existing?.subheading || fallback.subheading,
      body_json: existing?.body_json || fallback.body_json,
      cta_label: existing?.cta_label ?? fallback.cta_label,
      cta_href: existing?.cta_href ?? fallback.cta_href,
      secondary_cta_label:
        existing?.secondary_cta_label ?? fallback.secondary_cta_label,
      secondary_cta_href:
        existing?.secondary_cta_href ?? fallback.secondary_cta_href,
      sort_order: existing?.sort_order ?? fallback.sort_order,
      is_visible: nextVisible,
      updated_by: user.id,
    },
    { onConflict: "section_key" }
  );

  if (error) {
    redirect(`/super-admin/env?error=${encodeURIComponent(error.message)}`);
  }

  await logSuperAdminAudit(
    user.id,
    "TOGGLE_ADMIN_PORTAL_CARD",
    "site_sections",
    "admin_portal_card",
    { is_visible: nextVisible }
  );

  revalidatePath("/");
  revalidatePath("/super-admin/env");
  revalidatePath("/super-admin/audit");
  redirect("/super-admin/env?saved=card");
}
