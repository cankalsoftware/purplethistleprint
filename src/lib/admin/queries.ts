import {
  DEFAULT_CMS_PAGES,
  DEFAULT_CMS_POSTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SECTIONS,
} from "@/lib/cms/defaults";
import { publicEnv } from "@/lib/env";
import { getMemberOrderDetail } from "@/lib/orders/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CmsPage,
  CmsPost,
  Order,
  OrderStatus,
  OrderWithDetails,
  Product,
  ProofStatus,
  SiteSection,
  SignedUploadFile,
  SupportTicket,
  TicketMessage,
  UserRole,
} from "@/types/domain";

export interface AdminOrderRow extends Order {
  member_name: string | null;
  member_email: string;
  member_company: string | null;
  primary_product_name: string;
  latest_proof_status: ProofStatus | null;
  message_count: number;
}

export interface AdminDashboardStats {
  totalOrders: number;
  pendingProofOrders: number;
  inPrintOrders: number;
  activeProducts: number;
  publishedPages: number;
  publishedPosts: number;
  openTickets: number;
  recentOrders: AdminOrderRow[];
}

export interface AdminOrderDetail extends OrderWithDetails {
  member_profile: {
    id: string;
    email: string;
    full_name: string | null;
    phone: string | null;
    company_name: string | null;
  } | null;
}

export interface AdminSupportTicketRow extends SupportTicket {
  creator_name: string | null;
  creator_email: string | null;
  message_count: number;
}

export interface AdminSupportTicketDetail extends SupportTicket {
  creator_name: string | null;
  creator_email: string | null;
  messages: TicketMessage[];
  signed_screenshots: SignedUploadFile[];
}

export async function getAdminAllSections(): Promise<SiteSection[]> {
  const merged: Record<string, SiteSection> = { ...DEFAULT_SITE_SECTIONS };

  if (publicEnv.isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("site_sections")
          .select(
            "section_key, page_slug, title, heading, subheading, body_json, cta_label, cta_href, secondary_cta_label, secondary_cta_href, media_urls, sort_order, is_visible, updated_at"
          )
          .eq("page_slug", "home")
          .order("sort_order", { ascending: true });

        if (Array.isArray(data)) {
          for (const row of data) {
            if (row && typeof row.section_key === "string") {
              merged[row.section_key] = row as SiteSection;
            }
          }
        }
      }
    } catch {
      // Keep seed defaults on query error
    }
  }

  return Object.values(merged).sort((a, b) => a.sort_order - b.sort_order);
}

export async function getAdminPagesAndPosts(): Promise<{
  pages: CmsPage[];
  posts: CmsPost[];
}> {
  if (!publicEnv.isSupabaseConfigured) {
    return { pages: DEFAULT_CMS_PAGES, posts: DEFAULT_CMS_POSTS };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { pages: DEFAULT_CMS_PAGES, posts: DEFAULT_CMS_POSTS };
    }

    const [{ data: pageRows }, { data: postRows }] = await Promise.all([
      supabase
        .from("pages")
        .select(
          "id, slug, title, excerpt, content_md, meta_title, meta_description, is_published, updated_at"
        )
        .order("title", { ascending: true }),
      supabase
        .from("posts")
        .select(
          "id, slug, title, excerpt, content_md, cover_image_url, is_published, published_at, updated_at"
        )
        .order("updated_at", { ascending: false }),
    ]);

    return {
      pages:
        Array.isArray(pageRows) && pageRows.length > 0
          ? (pageRows as CmsPage[])
          : DEFAULT_CMS_PAGES,
      posts:
        Array.isArray(postRows) && postRows.length > 0
          ? (postRows as CmsPost[])
          : DEFAULT_CMS_POSTS,
    };
  } catch {
    return { pages: DEFAULT_CMS_PAGES, posts: DEFAULT_CMS_POSTS };
  }
}

export async function getAdminProducts(): Promise<Product[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return DEFAULT_PRODUCTS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_PRODUCTS;

    const { data } = await supabase
      .from("products")
      .select(
        "id, slug, name, category, short_description, description, base_price_pence, turnaround_hours, badge, image_url, is_featured, is_active, sort_order"
      )
      .order("sort_order", { ascending: true });

    return Array.isArray(data) && data.length > 0
      ? (data as Product[])
      : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getAdminOrders(
  statusFilter?: OrderStatus
): Promise<AdminOrderRow[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const { data: orderRows, error } = await query;
    if (error || !Array.isArray(orderRows) || orderRows.length === 0) {
      return [];
    }

    const orders = orderRows as Order[];
    const orderIds = orders.map((o) => o.id);
    const memberIds = Array.from(new Set(orders.map((o) => o.member_id)));

    const [
      { data: memberRows },
      { data: itemRows },
      { data: proofRows },
      { data: msgRows },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, company_name")
        .in("id", memberIds),
      supabase
        .from("order_items")
        .select("order_id, product_name")
        .in("order_id", orderIds),
      supabase
        .from("order_proofs")
        .select("order_id, status, version_number")
        .in("order_id", orderIds)
        .order("version_number", { ascending: false }),
      supabase
        .from("order_messages")
        .select("order_id")
        .in("order_id", orderIds),
    ]);

    const memberMap = new Map<
      string,
      { email: string; full_name: string | null; company_name: string | null }
    >();
    if (Array.isArray(memberRows)) {
      for (const m of memberRows as Array<{
        id: string;
        email: string;
        full_name: string | null;
        company_name: string | null;
      }>) {
        memberMap.set(m.id, m);
      }
    }

    const productMap = new Map<string, string>();
    if (Array.isArray(itemRows)) {
      for (const item of itemRows as Array<{
        order_id: string;
        product_name: string;
      }>) {
        if (!productMap.has(item.order_id)) {
          productMap.set(item.order_id, item.product_name);
        }
      }
    }

    const proofMap = new Map<string, ProofStatus>();
    if (Array.isArray(proofRows)) {
      for (const p of proofRows as Array<{
        order_id: string;
        status: ProofStatus;
      }>) {
        if (!proofMap.has(p.order_id)) {
          proofMap.set(p.order_id, p.status);
        }
      }
    }

    const msgCountMap = new Map<string, number>();
    if (Array.isArray(msgRows)) {
      for (const msg of msgRows as Array<{ order_id: string }>) {
        msgCountMap.set(msg.order_id, (msgCountMap.get(msg.order_id) ?? 0) + 1);
      }
    }

    return orders.map((order) => {
      const member = memberMap.get(order.member_id);
      return {
        ...order,
        member_name: member?.full_name ?? null,
        member_email: member?.email ?? "Client",
        member_company: member?.company_name ?? null,
        primary_product_name:
          productMap.get(order.id) ?? "Funeral & Memorial Stationery",
        latest_proof_status: proofMap.get(order.id) ?? null,
        message_count: msgCountMap.get(order.id) ?? 0,
      };
    });
  } catch {
    return [];
  }
}

export async function getAdminOrderDetail(
  adminUserId: string,
  orderId: string
): Promise<AdminOrderDetail | null> {
  const detail = await getMemberOrderDetail(adminUserId, orderId, true);
  if (!detail) return null;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ...detail, member_profile: null };
  }

  const { data: memberProfile } = await supabase
    .from("profiles")
    .select("id, email, full_name, phone, company_name")
    .eq("id", detail.member_id)
    .maybeSingle();

  return {
    ...detail,
    member_profile:
      (memberProfile as AdminOrderDetail["member_profile"]) ?? null,
  };
}

export async function getAdminSupportTickets(): Promise<
  AdminSupportTicketRow[]
> {
  if (!publicEnv.isSupabaseConfigured) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data: ticketRows, error } = await supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !Array.isArray(ticketRows) || ticketRows.length === 0) {
      return [];
    }

    const tickets = ticketRows as SupportTicket[];
    const creatorIds = Array.from(new Set(tickets.map((t) => t.created_by)));
    const ticketIds = tickets.map((t) => t.id);

    const [{ data: profileRows }, { data: msgRows }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name")
        .in("id", creatorIds),
      supabase
        .from("ticket_messages")
        .select("ticket_id")
        .in("ticket_id", ticketIds),
    ]);

    const profileMap = new Map<
      string,
      { email: string; full_name: string | null }
    >();
    if (Array.isArray(profileRows)) {
      for (const p of profileRows as Array<{
        id: string;
        email: string;
        full_name: string | null;
      }>) {
        profileMap.set(p.id, p);
      }
    }

    const msgCountMap = new Map<string, number>();
    if (Array.isArray(msgRows)) {
      for (const m of msgRows as Array<{ ticket_id: string }>) {
        msgCountMap.set(m.ticket_id, (msgCountMap.get(m.ticket_id) ?? 0) + 1);
      }
    }

    return tickets.map((ticket) => {
      const creator = profileMap.get(ticket.created_by);
      return {
        ...ticket,
        creator_name: creator?.full_name ?? null,
        creator_email: creator?.email ?? null,
        message_count: msgCountMap.get(ticket.id) ?? 0,
      };
    });
  } catch {
    return [];
  }
}

export async function getAdminSupportTicketDetail(
  ticketId: string
): Promise<AdminSupportTicketDetail | null> {
  if (!publicEnv.isSupabaseConfigured) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data: ticketData, error } = await supabase
      .from("support_tickets")
      .select("*")
      .eq("id", ticketId)
      .maybeSingle();

    if (error || !ticketData) return null;

    const ticket = ticketData as SupportTicket;

    const [{ data: creatorProfile }, { data: msgRows }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name")
        .eq("id", ticket.created_by)
        .maybeSingle(),
      supabase
        .from("ticket_messages")
        .select("*")
        .eq("ticket_id", ticket.id)
        .order("created_at", { ascending: true }),
    ]);

    const rawMessages = (
      Array.isArray(msgRows) ? msgRows : []
    ) as TicketMessage[];

    const senderIds = Array.from(new Set(rawMessages.map((m) => m.sender_id)));
    const senderMap = new Map<
      string,
      { full_name: string | null; role: UserRole }
    >();
    if (senderIds.length > 0) {
      const { data: senders } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .in("id", senderIds);

      if (Array.isArray(senders)) {
        for (const s of senders as Array<{
          id: string;
          full_name: string | null;
          role: UserRole;
        }>) {
          senderMap.set(s.id, { full_name: s.full_name, role: s.role });
        }
      }
    }

    const messages: TicketMessage[] = rawMessages.map((msg) => {
      const info = senderMap.get(msg.sender_id);
      return {
        ...msg,
        sender_name: info?.full_name || "Staff",
        sender_role: info?.role || "ADMIN",
      };
    });

    const screenshotPaths = Array.isArray(ticket.screenshot_paths)
      ? ticket.screenshot_paths
      : [];

    const signed_screenshots: SignedUploadFile[] = await Promise.all(
      screenshotPaths.map(async (path) => {
        const rawName = path.split("/").pop() || path;
        const cleanName = rawName.replace(/^\d+-/, "");
        const { data: signed } = await supabase.storage
          .from("support-attachments")
          .createSignedUrl(path, 3600, { download: cleanName });
        return {
          path,
          name: cleanName,
          signedUrl: signed?.signedUrl ?? null,
        };
      })
    );

    return {
      ...ticket,
      creator_name: creatorProfile?.full_name ?? null,
      creator_email: creatorProfile?.email ?? null,
      messages,
      signed_screenshots,
    };
  } catch {
    return null;
  }
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [orders, { pages, posts }, products, tickets] = await Promise.all([
    getAdminOrders(),
    getAdminPagesAndPosts(),
    getAdminProducts(),
    getAdminSupportTickets(),
  ]);

  return {
    totalOrders: orders.length,
    pendingProofOrders: orders.filter(
      (o) => o.status === "RECEIVED" || o.status === "DESIGNING"
    ).length,
    inPrintOrders: orders.filter(
      (o) => o.status === "APPROVED" || o.status === "PRINTING"
    ).length,
    activeProducts: products.filter((p) => p.is_active).length,
    publishedPages: pages.filter((p) => p.is_published).length,
    publishedPosts: posts.filter((p) => p.is_published).length,
    openTickets: tickets.filter(
      (t) => t.status === "OPEN" || t.status === "IN_PROGRESS"
    ).length,
    recentOrders: orders.slice(0, 6),
  };
}
