import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { LEGAL_POLICY_VERSION } from "@/lib/legal/documents";
import { recordGdprConsent } from "@/lib/legal/gdpr";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const cookieConsentSchema = z.object({
  analytics: z.boolean(),
  functional: z.boolean(),
});

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = cookieConsentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid cookie preference values." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.email) {
      await recordGdprConsent({
        userId: user.id,
        email: user.email,
        consentType: "COOKIE_PREFERENCE",
        policyVersion: LEGAL_POLICY_VERSION,
        metadata: {
          necessary: true,
          analytics: parsed.data.analytics,
          functional: parsed.data.functional,
        },
      });
    }
  }

  return NextResponse.json({ ok: true });
}
