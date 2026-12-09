# OWASP Security Audit & Remediation Report (2025/2026)

**Project:** Purple Thistle Print (`purplethistleprint.com`)  
**Audit Date:** 2026-12-09  
**Note on Payments:** Stripe is **not connected yet**; all Stripe checkout and webhook controls are defensive preparation for future activation.

---

## 1. Scope & Suites Applied

- **Detected Stack:** Next.js `16.5.1` (App Router + `src/proxy.ts`), React `19.2.4`, TypeScript `5`, Tailwind CSS `v4`, Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL RLS + Storage), zero-dependency Stripe Checkout REST/Webhook integration, `zod` `^4.6.7`, `pnpm`.
- **OWASP Top 10:2025 (Web & App Core `A01:2025`–`A10:2025`):** **Applied** across `src/`, `next.config.ts`, `supabase/migrations/`, and `package.json`.
- **OWASP Top 10 for LLM Applications (2026 `LLM01`–`LLM10`):** **N/A** (no LLM SDKs, prompt templates, RAG/vector stores, or generative AI endpoints exist in the application).
- **OWASP Top 10 for Agentic Applications (2026 `ASI01`–`ASI10`):** **N/A** (no autonomous agent loops, tool-calling frameworks, or MCP servers exist in application code).

---

## 2. Severity Summary & OWASP Matrix

| Severity | Found | Fixed | Remaining |
| --- | --- | --- | --- |
| **Critical** | 0 | 0 | 0 |
| **High** | 3 | 3 | 0 |
| **Medium** | 4 | 4 | 0 |
| **Low** | 3 | 3 | 0 |
| **Info** | 1 | 1 | 0 |

| OWASP Category | Initial Status | Post-Fix Status | Finding IDs |
| --- | --- | --- | --- |
| **A01:2025** Broken Access Control | Finding | **Fixed** | `F-01`, `F-02`, `F-08` |
| **A02:2025** Security Misconfiguration | Finding | **Fixed** | `F-05` |
| **A03:2025** Software Supply Chain Failures | Info | **Fixed** | `F-11` |
| **A04:2025** Cryptographic Failures | Finding | **Fixed** | `F-10` |
| **A05:2025** Injection | Finding | **Fixed** | `F-03` |
| **A06:2025** Insecure Design | Finding | **Fixed** | `F-01`, `F-06`, `F-07` |
| **A07:2025** Authentication Failures | Finding | **Fixed** | `F-07` |
| **A08:2025** Software or Data Integrity Failures | Finding | **Fixed** | `F-04`, `F-06` |
| **A09:2025** Security Logging & Alerting Failures | Finding | **Fixed** | `F-09` |
| **A10:2025** Mishandling of Exceptional Conditions | Finding | **Fixed** | `F-04`, `F-09` |
| **LLM01–LLM10 (2026)** | N/A | N/A | — |
| **ASI01–ASI10 (2026)** | N/A | N/A | — |

---

## 3. Detailed Findings & Remediation Status

### `F-01` — Direct Supabase RLS Permitted `MEMBER` Order Forgery (`PAID` / `£0`) & Proof Column Tampering
- **Severity:** **High** | **OWASP:** `A01:2025` Broken Access Control, `A06:2025` Insecure Design | **Status:** **Fixed**
- **Original Location:** [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql#L560-L634)
- **Risk & Evidence:** `orders_member_insert_own` only checked `member_id = auth.uid()`, allowing a `MEMBER` calling Supabase PostgREST directly to insert `status = 'APPROVED'`, `payment_status = 'PAID'`, or mismatched `total_pence`. Similarly, `order_proofs_member_review_or_admin` allowed an order-owning `MEMBER` to update any column on `order_proofs`.
- **Fix Implemented:** Added [`supabase/migrations/003_rls_hardening.sql`](../supabase/migrations/003_rls_hardening.sql) (and documented execution order in [`docs/supabase_setup.md`](supabase_setup.md)):
  - Tightened `orders_member_insert_own` to require `status = 'RECEIVED'`, `payment_status in ('PENDING', 'AWAITING_APPROVAL')`, `stripe_session_id is null`, non-negative amounts, and `total_pence = subtotal_pence + delivery_pence` for non-staff inserts.
  - Added `protect_order_proofs_member_update()` trigger blocking non-staff modifications to `order_id`, `version_number`, `file_path`, `notes`, and `uploaded_by`, restricting member updates to `PENDING_REVIEW` → `APPROVED` / `REVISION_REQUESTED`.
  - Configured storage bucket `file_size_limit` and `allowed_mime_types` for `order-uploads`, `order-proofs`, and `support-attachments`.

### `F-02` — Untrusted `Origin` Header Used for Stripe Checkout Redirect URLs (Open Redirect) *(Preparatory)*
- **Severity:** **High** | **OWASP:** `A01:2025` Broken Access Control | **Status:** **Fixed**
- **Location:** [`src/app/api/stripe/checkout/route.ts`](../src/app/api/stripe/checkout/route.ts)
- **Risk & Evidence:** `request.headers.get("origin")` was used directly to construct Stripe `successUrl` and `cancelUrl`.
- **Fix Implemented:** Removed `request.headers.get("origin")` and locked `baseUrl` strictly to server-configured `publicEnv.siteUrl`.

### `F-03` — Unvalidated `ctaHref` & `secondaryCtaHref` in Admin CMS Allowed Stored `javascript:` URI Injection
- **Severity:** **High** | **OWASP:** `A05:2025` Injection (Stored XSS) | **Status:** **Fixed**
- **Location:** [`src/app/admin/actions.ts`](../src/app/admin/actions.ts), [`src/lib/cms/queries.ts`](../src/lib/cms/queries.ts), [`src/components/layout/SiteHeader.tsx`](../src/components/layout/SiteHeader.tsx), [`src/components/storefront/HomePageSections.tsx`](../src/components/storefront/HomePageSections.tsx), [`src/components/storefront/AdminPortalCard.tsx`](../src/components/storefront/AdminPortalCard.tsx)
- **Risk & Evidence:** `siteSectionSchema` accepted arbitrary strings for `ctaHref` / `secondaryCtaHref`, which were rendered directly into `<Link href={...}>`.
- **Fix Implemented:** Added `isSafeCmsHref` / `sanitizeCmsHref` in [`src/lib/security.ts`](../src/lib/security.ts) (allowing only `#anchor`, safe relative `/path`, or `https://` URLs) and enforced it both in `siteSectionSchema` and across `normalizeSection()` and storefront components.

### `F-04` — Stripe Webhook Ignored DB Errors and Lacked Idempotency / Amount & Currency Checks *(Preparatory)*
- **Severity:** **Medium** | **OWASP:** `A08:2025` Software or Data Integrity Failures, `A10:2025` Mishandling of Exceptional Conditions | **Status:** **Fixed**
- **Location:** [`src/app/api/stripe/webhook/route.ts`](../src/app/api/stripe/webhook/route.ts)
- **Risk & Evidence:** Database update/audit errors were ignored, `currency` and `amount_total` were not verified against `orders.total_pence`, and replays could overwrite `REFUNDED` orders or log duplicate events.
- **Fix Implemented:** Added order lookup, `PAID`/`REFUNDED` idempotency guard, `currency === "gbp"` and `amount_total >= total_pence` checks, conditional `.in("payment_status", ["PENDING", "AWAITING_APPROVAL"])` update, and `HTTP 500` responses on transient DB errors.

### `F-05` — Missing `Content-Security-Policy` (CSP) and `Strict-Transport-Security` (HSTS) Headers
- **Severity:** **Medium** | **OWASP:** `A02:2025` Security Misconfiguration | **Status:** **Fixed**
- **Location:** [`next.config.ts`](../next.config.ts)
- **Risk & Evidence:** Browser-level CSP containment and HSTS transport enforcement were absent.
- **Fix Implemented:** Added a baseline `Content-Security-Policy` header (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self' https://checkout.stripe.com`, Supabase `img-src`/`connect-src`) and production `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`).

### `F-06` — File Uploads Trusted Client MIME Type Without Magic-Byte Verification
- **Severity:** **Medium** | **OWASP:** `A06:2025` Insecure Design, `A08:2025` Software or Data Integrity Failures | **Status:** **Fixed**
- **Location:** [`src/lib/security.ts`](../src/lib/security.ts), [`src/app/account/actions.ts`](../src/app/account/actions.ts), [`src/app/admin/actions.ts`](../src/app/admin/actions.ts), [`src/lib/orders/queries.ts`](../src/lib/orders/queries.ts), [`src/lib/admin/queries.ts`](../src/lib/admin/queries.ts)
- **Risk & Evidence:** Uploads previously checked only browser-supplied `file.type` and kept arbitrary filename extensions; untrusted downloads lacked `{ download: cleanName }`.
- **Fix Implemented:** Added `validateUploadedFile` (magic-byte signature checks for JPEG, PNG, WebP, and PDF + MIME consistency) and `buildSafeStorageFilename` (safe extension normalization), plus `{ download: cleanName }` on `order-uploads` and `support-attachments` signed URLs (`order-proofs` kept inline-previewable for families).

### `F-07` — Password Reset Left Existing Sessions Active; Auth Errors Leaked Raw Details
- **Severity:** **Medium** | **OWASP:** `A07:2025` Authentication Failures, `A06:2025` Insecure Design | **Status:** **Fixed**
- **Location:** [`src/app/auth/actions.ts`](../src/app/auth/actions.ts)
- **Risk & Evidence:** `updatePasswordAction` did not revoke existing sessions, and `signInAction` / `requestPasswordResetAction` reflected raw Supabase error strings.
- **Fix Implemented:** Added `await supabase.auth.signOut({ scope: "global" })` after password updates, normalized sign-in and password-reset responses to prevent email/state enumeration, and logged failures via `logSecurityEvent`. *(Note: Enable Supabase Auth rate limiting / bot protection in your Supabase Dashboard before launch.)*

### `F-08` — Redirect Sanitizer Did Not Reject Backslash-Prefixed Paths (`/\...`)
- **Severity:** **Low** | **OWASP:** `A01:2025` Broken Access Control | **Status:** **Fixed**
- **Location:** [`src/lib/security.ts`](../src/lib/security.ts), [`src/app/auth/actions.ts`](../src/app/auth/actions.ts), [`src/app/auth/callback/route.ts`](../src/app/auth/callback/route.ts)
- **Risk & Evidence:** Inline `next` checks only rejected `//`, not `/\`, `\`, or CRLF characters.
- **Fix Implemented:** Centralized `sanitizeNextPath` in [`src/lib/security.ts`](../src/lib/security.ts) rejecting `//`, `/\`, `\`, CRLF, and foreign origins.

### `F-09` — Silent Audit-Log Failures, Missing Outbound `fetch()` Timeouts & Raw Error Reflection
- **Severity:** **Low** | **OWASP:** `A09:2025` Security Logging & Alerting Failures, `A10:2025` Mishandling of Exceptional Conditions | **Status:** **Fixed**
- **Location:** [`src/app/admin/actions.ts`](../src/app/admin/actions.ts), [`src/app/super-admin/actions.ts`](../src/app/super-admin/actions.ts), [`src/app/account/actions.ts`](../src/app/account/actions.ts), [`src/lib/payments/stripe.ts`](../src/lib/payments/stripe.ts), [`src/app/api/indexnow/route.ts`](../src/app/api/indexnow/route.ts)
- **Risk & Evidence:** Audit-log insert errors and security rejections were silent, outbound `fetch()` calls had no timeout, and raw DB/Stripe messages were reflected in redirects/JSON.
- **Fix Implemented:** Added `AbortSignal.timeout(10_000)` to Stripe and IndexNow `fetch()` calls, added `logSecurityEvent` across auth/webhook/IndexNow/audit/order failures, and returned sanitized user-facing error messages.

### `F-10` — Predictable `Math.random()` Used for Order & Support Ticket Numbers
- **Severity:** **Low** | **OWASP:** `A04:2025` Cryptographic Failures | **Status:** **Fixed**
- **Location:** [`src/lib/orders/constants.ts`](../src/lib/orders/constants.ts), [`src/app/admin/actions.ts`](../src/app/admin/actions.ts)
- **Risk & Evidence:** `generateOrderNumber()` and `generateTicketNumber()` used `Math.random()`.
- **Fix Implemented:** Replaced with `generateSecureReference()` using `globalThis.crypto.getRandomValues` (Web Crypto API, client- and server-safe).

### `F-11` — Dependency Vulnerabilities in `next`, `zod`, `sharp`, and `postcss` (`pnpm audit`)
- **Severity:** **Info** *(Audit detected 33 advisories: 5 Critical, 12 High, 15 Moderate, 1 Low)* | **OWASP:** `A03:2025` Software Supply Chain Failures | **Status:** **Fixed**
- **Location:** [`package.json`](../package.json), [`pnpm-lock.yaml`](../pnpm-lock.yaml)
- **Risk & Evidence:** Initial `pnpm audit` failed inside the offline sandbox (`403`); running `pnpm audit --audit-level=moderate` in a networked shell reported 33 vulnerabilities across `next` (`16.2.9`), `zod` (`3.25.76`), `next>sharp`, and `next>postcss`.
- **Fix Implemented:** Upgraded `next` and `eslint-config-next` from `16.2.9` to `16.5.1` and `zod` from `3.25.76` to `^4.6.7` (also updating transitive `sharp` and `postcss`). Re-running both `pnpm audit --audit-level=moderate` and `pnpm audit --audit-level=low` returned **No known vulnerabilities found**, and `pnpm typecheck`, `pnpm lint`, and `pnpm build` passed cleanly.
