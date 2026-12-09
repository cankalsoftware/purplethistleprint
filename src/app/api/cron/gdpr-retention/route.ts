import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getServerEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function hasValidBearerToken(
  request: NextRequest,
  expectedToken: string
): boolean {
  if (!expectedToken) {
    return false;
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const provided = Buffer.from(authHeader.slice("Bearer ".length).trim(), "utf8");
  const expected = Buffer.from(expectedToken, "utf8");

  if (provided.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(provided, expected);
}

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  if (!hasValidBearerToken(request, env.indexNowAdminToken)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase service-role client unavailable." },
      { status: 503 }
    );
  }

  const { data, error } = await admin.rpc("purge_expired_gdpr_records");
  if (error) {
    return NextResponse.json(
      { error: `Retention purge RPC failed: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, summary: data });
}
