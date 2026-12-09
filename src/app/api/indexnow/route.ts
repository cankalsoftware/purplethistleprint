import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentAuthContext, hasRequiredRole } from "@/lib/auth/rbac";
import { getServerEnv } from "@/lib/env";
import { logSecurityEvent } from "@/lib/security";
import { INDEXNOW_URLS, SEO_SITE_URL } from "@/lib/seo";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const indexNowBodySchema = z.object({
  urls: z.array(z.string().url()).min(1).max(10000).optional(),
});

function hasValidBearerToken(request: NextRequest, expectedToken: string): boolean {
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

async function authorizeIndexNowRequest(
  request: NextRequest,
  expectedToken: string
): Promise<{ authorized: boolean; actorId: string | null }> {
  if (hasValidBearerToken(request, expectedToken)) {
    return { authorized: true, actorId: null };
  }

  const authContext = await getCurrentAuthContext();
  if (
    authContext.user &&
    authContext.profile &&
    hasRequiredRole(authContext.profile.role, "ADMIN")
  ) {
    return { authorized: true, actorId: authContext.user.id };
  }

  return { authorized: false, actorId: null };
}

export async function GET(request: NextRequest) {
  const serverEnv = getServerEnv();
  const { authorized } = await authorizeIndexNowRequest(
    request,
    serverEnv.indexNowAdminToken
  );

  if (!authorized) {
    return NextResponse.json(
      {
        error:
          "Method Not Allowed. Send an authenticated POST request to submit URLs to IndexNow.",
      },
      {
        status: 405,
        headers: { Allow: "POST" },
      }
    );
  }

  const key = serverEnv.indexNowKey;
  const host = new URL(SEO_SITE_URL).host;

  return NextResponse.json(
    {
      ok: true,
      message: "Use POST /api/indexnow to submit URLs to IndexNow.",
      host,
      keyLocation: `${SEO_SITE_URL}/${key}.txt`,
      urlCount: INDEXNOW_URLS.length,
      urlList: INDEXNOW_URLS,
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const serverEnv = getServerEnv();
  const { authorized, actorId } = await authorizeIndexNowRequest(
    request,
    serverEnv.indexNowAdminToken
  );

  if (!authorized) {
    logSecurityEvent("INDEXNOW_UNAUTHORIZED", { path: "/api/indexnow" });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let urlList = INDEXNOW_URLS;

  const rawBody = await request.text();
  if (rawBody.trim().length > 0) {
    let jsonBody: unknown;
    try {
      jsonBody = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = indexNowBodySchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid URL list." },
        { status: 400 }
      );
    }

    if (parsed.data.urls) {
      const hasForeignOrigin = parsed.data.urls.some(
        (url) => !url.startsWith(`${SEO_SITE_URL}/`) && url !== SEO_SITE_URL
      );
      if (hasForeignOrigin) {
        return NextResponse.json(
          { error: `All URLs must belong to ${SEO_SITE_URL}.` },
          { status: 400 }
        );
      }
      urlList = parsed.data.urls;
    }
  }

  const key = serverEnv.indexNowKey;
  const host = new URL(SEO_SITE_URL).host;
  const payload = {
    host,
    key,
    keyLocation: `${SEO_SITE_URL}/${key}.txt`,
    urlList,
  };

  try {
    const upstream = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    const ok = upstream.ok;

    if (ok && actorId) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error: auditError } = await supabase.from("audit_logs").insert({
          actor_id: actorId,
          action: "SUBMIT_INDEXNOW",
          entity_type: "seo",
          entity_id: host,
          metadata: {
            submitted_count: urlList.length,
            status: upstream.status,
          },
        });
        if (auditError) {
          logSecurityEvent("AUDIT_LOG_INSERT_FAILED", {
            action: "SUBMIT_INDEXNOW",
            entityId: host,
            code: auditError.code,
          });
        }
      }
    }

    return NextResponse.json(
      {
        ok,
        status: upstream.status,
        submittedCount: urlList.length,
        urlList,
      },
      { status: ok ? 200 : 502 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        status: 502,
        submittedCount: 0,
        urlList,
        error: "Failed to reach api.indexnow.org.",
      },
      { status: 502 }
    );
  }
}
