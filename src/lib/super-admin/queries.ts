import {
  getAdminSupportTickets,
  type AdminSupportTicketRow,
} from "@/lib/admin/queries";
import { DEFAULT_SITE_SECTIONS } from "@/lib/cms/defaults";
import { getServerEnv, publicEnv } from "@/lib/env";
import { SEO_SITE_URL } from "@/lib/seo";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AuditLogEntry,
  SupportTicketStatus,
  UserProfile,
  UserRole,
} from "@/types/domain";

export interface SuperAdminOverviewStats {
  totalUsers: number;
  memberCount: number;
  adminCount: number;
  superAdminCount: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  totalOrders: number;
  auditLogCount: number;
  recentTickets: AdminSupportTicketRow[];
  recentAuditLogs: AuditLogEntry[];
}

export interface EnvironmentHealthReport {
  publicConfig: {
    siteUrl: string;
    seoSiteUrl: string;
    adminUrl: string;
    showAdminCard: boolean;
    cmsPreviewEnabled: boolean;
    superAdminName: string;
    superAdminUrl: string;
    adminPortalCardVisible: boolean;
  };
  integrations: Array<{
    name: string;
    configured: boolean;
    purpose: string;
  }>;
}

export async function getSuperAdminUsers(
  roleFilter?: UserRole
): Promise<UserProfile[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("profiles")
      .select(
        "id, email, full_name, phone, company_name, role, created_at, updated_at"
      )
      .order("created_at", { ascending: false });

    if (roleFilter) {
      query = query.eq("role", roleFilter);
    }

    const { data, error } = await query;
    if (error || !Array.isArray(data)) {
      return [];
    }

    return data as UserProfile[];
  } catch {
    return [];
  }
}

export async function getSuperAdminTickets(
  statusFilter?: SupportTicketStatus
): Promise<AdminSupportTicketRow[]> {
  const allTickets = await getAdminSupportTickets();
  if (!statusFilter) {
    return allTickets;
  }
  return allTickets.filter((ticket) => ticket.status === statusFilter);
}

export async function getSuperAdminAuditLogs(
  limit = 50,
  actionFilter?: string
): Promise<AuditLogEntry[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("audit_logs")
      .select("id, actor_id, action, entity_type, entity_id, metadata, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (actionFilter) {
      query = query.eq("action", actionFilter);
    }

    const { data: logRows, error } = await query;
    if (error || !Array.isArray(logRows) || logRows.length === 0) {
      return [];
    }

    const logs = logRows as AuditLogEntry[];
    const actorIds = Array.from(
      new Set(
        logs
          .map((entry) => entry.actor_id)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      )
    );

    const actorMap = new Map<
      string,
      { full_name: string | null; email: string }
    >();

    if (actorIds.length > 0) {
      const { data: actorRows } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", actorIds);

      if (Array.isArray(actorRows)) {
        for (const actor of actorRows as Array<{
          id: string;
          full_name: string | null;
          email: string;
        }>) {
          actorMap.set(actor.id, {
            full_name: actor.full_name,
            email: actor.email,
          });
        }
      }
    }

    return logs.map((entry) => {
      const actor = entry.actor_id ? actorMap.get(entry.actor_id) : undefined;
      return {
        ...entry,
        actor_name: actor?.full_name ?? null,
        actor_email: actor?.email ?? (entry.actor_id ? null : "System / Webhook"),
      };
    });
  } catch {
    return [];
  }
}

export async function getEnvironmentHealthReport(): Promise<EnvironmentHealthReport> {
  const serverEnv = getServerEnv();

  let adminPortalCardVisible =
    DEFAULT_SITE_SECTIONS.admin_portal_card.is_visible;

  if (publicEnv.isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("site_sections")
          .select("is_visible")
          .eq("section_key", "admin_portal_card")
          .maybeSingle();

        if (typeof data?.is_visible === "boolean") {
          adminPortalCardVisible = data.is_visible;
        }
      }
    } catch {
      // Fall back to default visibility
    }
  }

  return {
    publicConfig: {
      siteUrl: publicEnv.siteUrl,
      seoSiteUrl: SEO_SITE_URL,
      adminUrl: publicEnv.adminUrl,
      showAdminCard: publicEnv.showAdminCard,
      cmsPreviewEnabled: publicEnv.cmsPreviewEnabled,
      superAdminName: publicEnv.superAdminName,
      superAdminUrl: publicEnv.superAdminUrl,
      adminPortalCardVisible,
    },
    integrations: [
      {
        name: "Supabase Project & Anon Key",
        configured: publicEnv.isSupabaseConfigured,
        purpose: "PostgreSQL database, Auth sessions, and Storage buckets",
      },
      {
        name: "Supabase Service Role Key",
        configured: Boolean(serverEnv.supabaseServiceRoleKey),
        purpose: "Server-side Stripe webhook updates & privileged sync",
      },
      {
        name: "Stripe Secret Key (GBP)",
        configured: Boolean(serverEnv.stripeSecretKey),
        purpose: "Creating GBP Stripe Checkout sessions",
      },
      {
        name: "Stripe Webhook Secret",
        configured: Boolean(serverEnv.stripeWebhookSecret),
        purpose: "Verifying signed Stripe payment completion events",
      },
      {
        name: "SMTP Transactional Email",
        configured: Boolean(
          serverEnv.smtpHost && serverEnv.smtpUser && serverEnv.smtpPass
        ),
        purpose: "Automated order & proof alert emails",
      },
      {
        name: "IndexNow Admin Token",
        configured: Boolean(serverEnv.indexNowAdminToken),
        purpose: "Bearer token protection for POST /api/indexnow",
      },
    ],
  };
}

export async function getSuperAdminOverviewStats(): Promise<SuperAdminOverviewStats> {
  const [users, tickets, recentAuditLogs] = await Promise.all([
    getSuperAdminUsers(),
    getSuperAdminTickets(),
    getSuperAdminAuditLogs(6),
  ]);

  let totalOrders = 0;
  let auditLogCount = recentAuditLogs.length;

  if (publicEnv.isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const [{ count: ordersCount }, { count: logsCount }] = await Promise.all([
          supabase
            .from("orders")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("audit_logs")
            .select("id", { count: "exact", head: true }),
        ]);

        totalOrders = ordersCount ?? 0;
        auditLogCount = logsCount ?? recentAuditLogs.length;
      }
    } catch {
      // Keep zero counts on query error
    }
  }

  return {
    totalUsers: users.length,
    memberCount: users.filter((u) => u.role === "MEMBER").length,
    adminCount: users.filter((u) => u.role === "ADMIN").length,
    superAdminCount: users.filter((u) => u.role === "SUPER_ADMIN").length,
    openTickets: tickets.filter((t) => t.status === "OPEN").length,
    inProgressTickets: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    resolvedTickets: tickets.filter(
      (t) => t.status === "RESOLVED" || t.status === "CLOSED"
    ).length,
    totalOrders,
    auditLogCount,
    recentTickets: tickets
      .filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS")
      .slice(0, 5),
    recentAuditLogs,
  };
}
