import { NextResponse } from "next/server";
import { getMemberConsentRecords } from "@/lib/legal/gdpr";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [profileRes, ordersRes, consentRecords] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, phone, company_name, role, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("orders")
      .select(
        "id, order_number, status, payment_method, payment_status, delivery_method, deceased_name, service_date, service_venue, delivery_address, customer_notes, created_at, retention_expires_at, order_items(product_name, quantity, selected_options, custom_wording, uploaded_asset_paths), order_messages(body, created_at)"
      )
      .eq("member_id", user.id)
      .order("created_at", { ascending: false }),
    getMemberConsentRecords(user.id),
  ]);

  const exportPayload = {
    exported_at_utc: new Date().toISOString(),
    data_controller: "Purple Thistle Print (Sole Trader, Bearsden & Glasgow)",
    retention_policy: {
      operational_data_months: 6,
      compliance_proof_months: 12,
    },
    profile: profileRes.data ?? { id: user.id, email: user.email },
    orders: ordersRes.data ?? [],
    gdpr_consent_records: consentRecords,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="purple-thistle-print-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
