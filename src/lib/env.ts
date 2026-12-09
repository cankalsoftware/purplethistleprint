function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === "") {
    return fallback;
  }
  return value.toLowerCase() === "true" || value === "1";
}

function readOptionalId(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    return fallback;
  }
  const lower = trimmed.toLowerCase();
  if (lower === "off" || lower === "false" || lower === "none") {
    return "";
  }
  return trimmed;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim() ||
  "";

export const publicEnv = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
  siteName: process.env.NEXT_PUBLIC_SITE_NAME?.trim() || "Purple Thistle Print",
  adminUrl: process.env.NEXT_PUBLIC_ADMIN_URL?.trim() || "/admin",
  showAdminCard: readBoolean(process.env.NEXT_PUBLIC_SHOW_ADMIN_CARD, true),
  cmsPreviewEnabled: readBoolean(
    process.env.NEXT_PUBLIC_CMS_PREVIEW_ENABLED,
    true
  ),
  superAdminName:
    process.env.NEXT_PUBLIC_SUPER_ADMIN_NAME?.trim() || "cankalsoftware.com",
  superAdminUrl:
    process.env.NEXT_PUBLIC_SUPER_ADMIN_URL?.trim() ||
    "https://cankalsoftware.com",
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
  gtmId: readOptionalId(process.env.NEXT_PUBLIC_GTM_ID, "GTM-5T8JQ7J8"),
  gaMeasurementId: readOptionalId(
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    "G-E7DT5MVF3G"
  ),
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ?? "",
} as const;

export function getServerEnv() {
  return {
    supabaseServiceRoleKey:
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.SUPABASE_SECRET_KEY?.trim() ||
      "",
    stripeSecretKey: process.env.STRIPE_SECRET_KEY?.trim() ?? "",
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "",
    smtpHost: process.env.SMTP_HOST?.trim() ?? "",
    smtpPort: Number(process.env.SMTP_PORT || "587"),
    smtpUser: process.env.SMTP_USER?.trim() ?? "",
    smtpPass: process.env.SMTP_PASS?.trim() ?? "",
    emailFrom:
      process.env.EMAIL_FROM?.trim() ||
      "Purple Thistle Print <sales@purplethistleprint.com>",
    indexNowKey:
      process.env.INDEXNOW_KEY?.trim() || "b4f9c2e8a1d746039e5b2c8f4a71d6e0",
    indexNowAdminToken: process.env.INDEXNOW_ADMIN_TOKEN?.trim() ?? "",
  } as const;
}
