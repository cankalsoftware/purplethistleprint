import { publicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Order,
  OrderItem,
  OrderMessage,
  OrderProof,
  OrderWithDetails,
  SignedUploadFile,
  UserRole,
} from "@/types/domain";

export interface MemberOrderSummary extends Order {
  primaryProductName: string;
  itemCount: number;
  pendingProofCount: number;
  messageCount: number;
}

/**
 * Fetches all orders owned by the current member with lightweight item, proof, and message counts.
 */
export async function getMemberOrders(
  userId: string
): Promise<MemberOrderSummary[]> {
  if (!publicEnv.isSupabaseConfigured) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data: orderRows, error } = await supabase
      .from("orders")
      .select("*")
      .eq("member_id", userId)
      .order("created_at", { ascending: false });

    if (error || !Array.isArray(orderRows) || orderRows.length === 0) {
      return [];
    }

    const orders = orderRows as Order[];
    const orderIds = orders.map((o) => o.id);

    const [{ data: itemsData }, { data: proofsData }, { data: messagesData }] =
      await Promise.all([
        supabase
          .from("order_items")
          .select("order_id, product_name")
          .in("order_id", orderIds),
        supabase
          .from("order_proofs")
          .select("order_id, status")
          .in("order_id", orderIds),
        supabase
          .from("order_messages")
          .select("order_id")
          .in("order_id", orderIds),
      ]);

    const itemsMap = new Map<string, string[]>();
    if (Array.isArray(itemsData)) {
      for (const row of itemsData as Array<{ order_id: string; product_name: string }>) {
        const list = itemsMap.get(row.order_id) ?? [];
        list.push(row.product_name);
        itemsMap.set(row.order_id, list);
      }
    }

    const pendingProofMap = new Map<string, number>();
    if (Array.isArray(proofsData)) {
      for (const row of proofsData as Array<{ order_id: string; status: string }>) {
        if (row.status === "PENDING_REVIEW") {
          pendingProofMap.set(
            row.order_id,
            (pendingProofMap.get(row.order_id) ?? 0) + 1
          );
        }
      }
    }

    const messageCountMap = new Map<string, number>();
    if (Array.isArray(messagesData)) {
      for (const row of messagesData as Array<{ order_id: string }>) {
        messageCountMap.set(
          row.order_id,
          (messageCountMap.get(row.order_id) ?? 0) + 1
        );
      }
    }

    return orders.map((order) => {
      const productNames = itemsMap.get(order.id) ?? [];
      return {
        ...order,
        primaryProductName:
          productNames[0] || "Funeral & Memorial Stationery",
        itemCount: productNames.length,
        pendingProofCount: pendingProofMap.get(order.id) ?? 0,
        messageCount: messageCountMap.get(order.id) ?? 0,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Fetches full order details including items, signed upload URLs, signed PDF proof URLs,
 * and threaded Member <-> Admin messages.
 */
export async function getMemberOrderDetail(
  userId: string,
  orderId: string,
  isStaff = false
): Promise<OrderWithDetails | null> {
  if (!publicEnv.isSupabaseConfigured) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    let orderQuery = supabase.from("orders").select("*").eq("id", orderId);
    if (!isStaff) {
      orderQuery = orderQuery.eq("member_id", userId);
    }

    const { data: orderData, error: orderError } = await orderQuery.maybeSingle();
    if (orderError || !orderData) {
      return null;
    }

    const order = orderData as Order;

    const [{ data: itemsData }, { data: proofsData }, { data: messagesData }] =
      await Promise.all([
        supabase
          .from("order_items")
          .select("*")
          .eq("order_id", order.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("order_proofs")
          .select("*")
          .eq("order_id", order.id)
          .order("version_number", { ascending: false }),
        supabase
          .from("order_messages")
          .select("*")
          .eq("order_id", order.id)
          .order("created_at", { ascending: true }),
      ]);

    const items = (Array.isArray(itemsData) ? itemsData : []) as OrderItem[];
    const rawProofs = (Array.isArray(proofsData) ? proofsData : []) as OrderProof[];
    const rawMessages = (
      Array.isArray(messagesData) ? messagesData : []
    ) as OrderMessage[];

    // Generate 1-hour signed URLs for proofs
    const proofs: OrderProof[] = await Promise.all(
      rawProofs.map(async (proof) => {
        const { data: signed } = await supabase.storage
          .from("order-proofs")
          .createSignedUrl(proof.file_path, 3600);
        return {
          ...proof,
          signed_url: signed?.signedUrl ?? null,
        };
      })
    );

    // Generate 1-hour signed URLs for uploaded photos / wording documents
    const uploadPaths = items.flatMap((item) =>
      Array.isArray(item.uploaded_asset_paths) ? item.uploaded_asset_paths : []
    );

    const signed_uploads: SignedUploadFile[] = await Promise.all(
      uploadPaths.map(async (path) => {
        const rawName = path.split("/").pop() || path;
        const cleanName = rawName.replace(/^\d+-/, "");
        const { data: signed } = await supabase.storage
          .from("order-uploads")
          .createSignedUrl(path, 3600, { download: cleanName });
        return {
          path,
          name: cleanName,
          signedUrl: signed?.signedUrl ?? null,
        };
      })
    );

    // Enrich messages with sender profile names/roles where readable
    const senderIds = Array.from(new Set(rawMessages.map((m) => m.sender_id)));
    const senderMap = new Map<
      string,
      { full_name: string | null; role: UserRole }
    >();

    if (senderIds.length > 0) {
      const { data: senderRows } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .in("id", senderIds);

      if (Array.isArray(senderRows)) {
        for (const row of senderRows as Array<{
          id: string;
          full_name: string | null;
          role: UserRole;
        }>) {
          senderMap.set(row.id, { full_name: row.full_name, role: row.role });
        }
      }
    }

    const messages: OrderMessage[] = rawMessages.map((msg) => {
      const senderInfo = senderMap.get(msg.sender_id);
      return {
        ...msg,
        sender_name:
          senderInfo?.full_name ||
          (msg.sender_id === order.member_id ? "Client" : "Purple Thistle Studio"),
        sender_role:
          senderInfo?.role ||
          (msg.sender_id === order.member_id ? "MEMBER" : "ADMIN"),
      };
    });

    return {
      ...order,
      items,
      proofs,
      messages,
      signed_uploads,
    };
  } catch {
    return null;
  }
}
