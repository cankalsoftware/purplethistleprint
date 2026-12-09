export interface ValidatedUploadResult {
  ok: true;
  buffer: ArrayBuffer;
  detectedMime: "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
  safeExtension: ".jpg" | ".png" | ".webp" | ".pdf";
}

export interface InvalidUploadResult {
  ok: false;
  error: string;
}

const TRUSTED_ORIGIN_BASE = "https://purplethistleprint.com";

/**
 * Validates relative redirect targets against open-redirect vectors
 * (protocol-relative //, backslash /\, absolute URLs, and CRLF).
 */
export function sanitizeNextPath(
  nextPath: string | null | undefined
): string | null {
  if (!nextPath) return null;
  const trimmed = nextPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\\") ||
    /[\r\n]/.test(trimmed)
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, TRUSTED_ORIGIN_BASE);
    if (parsed.origin !== TRUSTED_ORIGIN_BASE) {
      return null;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/**
 * Allows only in-page anchors (#...), safe relative paths (/...), or explicit https:// URLs.
 */
export function isSafeCmsHref(href: string | null | undefined): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) {
    return false;
  }

  if (/^#[A-Za-z0-9_-]+$/.test(trimmed)) {
    return true;
  }

  if (trimmed.startsWith("/")) {
    return sanitizeNextPath(trimmed) !== null;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeCmsHref(
  href: string | null | undefined
): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  return isSafeCmsHref(trimmed) ? trimmed : null;
}

/**
 * Generates an unpredictable uppercase reference code using Web Crypto
 * (safe in both server and client bundles).
 */
export function generateSecureReference(prefix: string): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");

  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

  return `${prefix}-${y}${m}${d}-${hex}`;
}

function detectFileSignature(bytes: Uint8Array): {
  detectedMime: ValidatedUploadResult["detectedMime"];
  safeExtension: ValidatedUploadResult["safeExtension"];
} | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { detectedMime: "image/jpeg", safeExtension: ".jpg" };
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { detectedMime: "image/png", safeExtension: ".png" };
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { detectedMime: "image/webp", safeExtension: ".webp" };
  }

  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { detectedMime: "application/pdf", safeExtension: ".pdf" };
  }

  return null;
}

/**
 * Validates file size, magic bytes, and optional browser MIME type before upload.
 */
export async function validateUploadedFile(
  file: File,
  maxBytes: number
): Promise<ValidatedUploadResult | InvalidUploadResult> {
  if (file.size <= 0) {
    return { ok: false, error: `File "${file.name}" is empty.` };
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `File "${file.name}" exceeds the ${maxMb} MB limit.`,
    };
  }

  const buffer = await file.arrayBuffer();
  const signature = detectFileSignature(new Uint8Array(buffer));
  if (!signature) {
    return {
      ok: false,
      error: `Unsupported or invalid file content for "${file.name}". Please upload JPEG, PNG, WebP, or PDF files.`,
    };
  }

  const rawMime = file.type.trim().toLowerCase();
  const normalizedClientMime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  if (
    normalizedClientMime &&
    normalizedClientMime !== "application/octet-stream" &&
    normalizedClientMime !== signature.detectedMime
  ) {
    return {
      ok: false,
      error: `File "${file.name}" content does not match its declared file type.`,
    };
  }

  return {
    ok: true,
    buffer,
    detectedMime: signature.detectedMime,
    safeExtension: signature.safeExtension,
  };
}

export function buildSafeStorageFilename(
  originalName: string,
  safeExtension: ValidatedUploadResult["safeExtension"]
): string {
  const withoutExt = originalName.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);

  return `${cleaned || "upload"}${safeExtension}`;
}

/**
 * Structured security logger for auth rejections, webhook anomalies, and audit write errors.
 * Never pass passwords, tokens, or secret keys in details.
 */
export function logSecurityEvent(
  event: string,
  details: Record<string, unknown> = {}
): void {
  console.warn(
    JSON.stringify({
      level: "security",
      event,
      timestamp: new Date().toISOString(),
      ...details,
    })
  );
}
