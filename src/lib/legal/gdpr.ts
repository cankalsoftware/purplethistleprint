import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { LEGAL_POLICY_VERSION } from "@/lib/legal/documents";

export type GdprConsentType =
  | "REGISTRATION"
  | "PHOTO_UPLOAD"
  | "COOKIE_PREFERENCE"
  | "TERMS_ACCEPTANCE";

export interface GdprConsentRecordRow {
  id: string;
  user_id: string | null;
  email_sha256: string;
  email_masked: string;
  consent_type: GdprConsentType;
  policy_version: string;
  consented_at: string;
  ip_hash: string | null;
  user_agent_summary: string | null;
  metadata: Record<string, unknown>;
  retain_until: string;
}

export type DeletionRequestStatus =
  | "PENDING_EMAIL_CONFIRMATION"
  | "CONFIRMED_AND_ERASED"
  | "EXPIRED"
  | "CANCELLED";

export interface AccountDeletionRequestRow {
  id: string;
  reference_code: string;
  user_id: string | null;
  email_sha256: string;
  email_masked: string;
  status: DeletionRequestStatus;
  requested_at: string;
  token_expires_at: string;
  confirmed_at: string | null;
  erasure_completed_at: string | null;
  erased_summary: Record<string, unknown>;
  retain_until: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashEmail(email: string): string {
  return createHash("sha256").update(normalizeEmail(email), "utf8").digest("hex");
}

export function maskEmail(email: string): string {
  const clean = normalizeEmail(email);
  const parts = clean.split("@");
  if (parts.length !== 2) return "***";
  const [local, domain] = parts;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim(), "utf8").digest("hex");
}

export function hashIp(ip: string | null | undefined): string | null {
  const clean = ip?.trim();
  if (!clean) return null;
  return createHash("sha256").update(clean, "utf8").digest("hex").slice(0, 32);
}

export function generateDeletionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function generateErasureReferenceCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `ERASURE-${datePart}-${suffix}`;
}

export function isFutureTimestamp(isoTimestamp: string): boolean {
  return new Date(isoTimestamp).getTime() > Date.now();
}

export async function extractRequestAuditMeta(): Promise<{
  ipHash: string | null;
  userAgentSummary: string | null;
}> {
  try {
    const headerStore = await headers();
    const forwardedFor = headerStore.get("x-forwarded-for");
    const firstIp = forwardedFor ? forwardedFor.split(",")[0]?.trim() : null;
    const realIp = headerStore.get("x-real-ip")?.trim() || null;
    const ua = headerStore.get("user-agent")?.trim() || null;
    return {
      ipHash: hashIp(firstIp || realIp),
      userAgentSummary: ua ? ua.slice(0, 160) : null,
    };
  } catch {
    return { ipHash: null, userAgentSummary: null };
  }
}

interface RecordConsentInput {
  userId?: string | null;
  email: string;
  consentType: GdprConsentType;
  policyVersion?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Persists a 12-month decoupled GDPR consent confirmation record.
 * Never throws so authentication/order UX is never broken if SQL migration 003
 * has not been applied in a fresh dev environment yet.
 */
export async function recordGdprConsent({
  userId = null,
  email,
  consentType,
  policyVersion = LEGAL_POLICY_VERSION,
  metadata = {},
}: RecordConsentInput): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin || !email.trim()) {
    return;
  }

  try {
    const { ipHash, userAgentSummary } = await extractRequestAuditMeta();
    const { error } = await admin.from("gdpr_consent_records").insert({
      user_id: userId,
      email_sha256: hashEmail(email),
      email_masked: maskEmail(email),
      consent_type: consentType,
      policy_version: policyVersion,
      ip_hash: ipHash,
      user_agent_summary: userAgentSummary,
      metadata,
    });

    if (error) {
      console.warn(
        "[gdpr] Failed to insert gdpr_consent_records:",
        error.message
      );
    }
  } catch (err) {
    console.warn("[gdpr] Unexpected error recording consent:", err);
  }
}

export async function getMemberConsentRecords(
  userId: string
): Promise<GdprConsentRecordRow[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("gdpr_consent_records")
    .select(
      "id, user_id, email_sha256, email_masked, consent_type, policy_version, consented_at, ip_hash, user_agent_summary, metadata, retain_until"
    )
    .eq("user_id", userId)
    .order("consented_at", { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return data as GdprConsentRecordRow[];
}

export async function getMemberDeletionRequests(
  userId: string
): Promise<AccountDeletionRequestRow[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("account_deletion_requests")
    .select(
      "id, reference_code, user_id, email_sha256, email_masked, status, requested_at, token_expires_at, confirmed_at, erasure_completed_at, erased_summary, retain_until"
    )
    .eq("user_id", userId)
    .order("requested_at", { ascending: false })
    .limit(10);

  if (error || !data) {
    return [];
  }

  return data as AccountDeletionRequestRow[];
}

export async function getSuperAdminComplianceRecords(limit = 25): Promise<{
  consents: GdprConsentRecordRow[];
  deletions: AccountDeletionRequestRow[];
}> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { consents: [], deletions: [] };
  }

  const [consentsRes, deletionsRes] = await Promise.all([
    admin
      .from("gdpr_consent_records")
      .select(
        "id, user_id, email_sha256, email_masked, consent_type, policy_version, consented_at, ip_hash, user_agent_summary, metadata, retain_until"
      )
      .order("consented_at", { ascending: false })
      .limit(limit),
    admin
      .from("account_deletion_requests")
      .select(
        "id, reference_code, user_id, email_sha256, email_masked, status, requested_at, token_expires_at, confirmed_at, erasure_completed_at, erased_summary, retain_until"
      )
      .order("requested_at", { ascending: false })
      .limit(limit),
  ]);

  return {
    consents: (consentsRes.data as GdprConsentRecordRow[] | null) ?? [],
    deletions: (deletionsRes.data as AccountDeletionRequestRow[] | null) ?? [],
  };
}
