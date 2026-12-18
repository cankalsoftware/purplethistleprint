# Project Ideas, Requests & Decision Log

Structured, version-controlled record of key product ideas, feature requests, architectural decisions, referrals, and future references for **Purple Thistle Print** (`purplethistleprint.com`).

## Entry Template

```markdown
### YYYY-MM-DD — <Short Title>
- **Type**: Idea | Request | Decision | Referral
- **Status**: Planned | In Progress | Implemented | Reference
- **Summary**: Concise description of the idea, request, or referral.
- **Outcome / Next Step**: What was decided or what remains.
- **Related**: Relevant file paths, routes, or public links.
```

---

## Key Ideas & Backlog

### 2026-12-09 — Update Placeholder Studio Phone Number to `07770 677150`
- **Type**: Request
- **Status**: Implemented
- **Summary**: Replaced the seed placeholder telephone number with the live studio telephone (`07770 677150` / `+447770677150`) across `src/lib/cms/defaults.ts`, `SiteHeader.tsx`, `SiteFooter.tsx`, `src/app/admin/content/page.tsx`, `supabase/migrations/seed.sql`, `supabase/migrations/004_gdpr_legal_compliance.sql`, `src/lib/seo.ts`, `public/llms.txt`, and `public/llms-full.txt`.
- **Outcome / Next Step**: Telephone link (`tel:+447770677150`) and `LocalBusiness.telephone` JSON-LD are active; run `004_gdpr_legal_compliance.sql` in Supabase SQL Editor to sync existing CMS database rows.
- **Related**: `src/lib/cms/defaults.ts`, `supabase/migrations/004_gdpr_legal_compliance.sql`, `src/lib/seo.ts`, `public/llms.txt`, `docs/vercel_deployment.md`

### 2026-12-09 — Google Analytics (GA4) & Google Search Console Linking
- **Type**: Request
- **Status**: Planned
- **Summary**: Privacy disclosures, PECR consent-gating (`GoogleAnalyticsLoader.tsx` blocked unless opted into Optional Analytics and never active on private portals), and env hooks (`NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) are implemented. Live Google property creation, Search Console domain verification, sitemap submission, and GA4 ↔ Search Console linking will be completed post-deploy.
- **Outcome / Next Step**: Follow the Google Analytics & Search Console plan in `docs/phases.md` and `docs/vercel_deployment.md` once deployed to `purplethistleprint.com`.
- **Related**: `src/components/legal/GoogleAnalyticsLoader.tsx`, `src/components/legal/CookieConsentBanner.tsx`, `src/app/layout.tsx`, `docs/phases.md`, `docs/vercel_deployment.md`

### 2026-12-09 — Member, Admin CMS & Super Admin Portal CRUD Workflows
- **Type**: Idea
- **Status**: Implemented
- **Summary**: Build interactive portal workflows for `/account` (order configuration, photo/wording upload to `order-uploads`, PDF proof approval/revision, messaging), `/admin` (front-page `site_sections` editor, product management, proof upload to `order-proofs`, ticket desk), and `/super-admin` (RBAC role promotion UI, ticket triage, audit log viewer), plus Stripe Checkout GBP & SMTP transactional email integration.
- **Outcome / Next Step**: Phases 3, 4, and 5 portal CRUD workflows (Member Portal, Admin CMS/Print Desk, and Super Admin Console) are implemented; optional SMTP transactional email alerts and production Vercel launch remain for Phase 6.
- **Related**: `src/app/account/page.tsx`, `src/app/admin/page.tsx`, `src/app/super-admin/page.tsx`, `src/app/super-admin/tickets/page.tsx`, `src/app/super-admin/users/page.tsx`, `src/app/super-admin/audit/page.tsx`

---

## Implemented Requests & Decisions

### 2026-12-18 — Automated Post-Deploy IndexNow & Legacy WordPress `410 Gone` Cleanup
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Replaced the manual IndexNow button in `/super-admin/env` with an automated post-deploy GitHub Actions workflow (`.github/workflows/indexnow-on-deploy.yml` + `scripts/submit-indexnow.mjs`) that triggers on every successful Vercel Production deployment. Narrowed `next.config.ts` permanent redirects to relevant legacy pages (`/home`, `/contact-us`, `/about`, `/about-us`) and configured `src/proxy.ts` to return HTTP `410 Gone` (`X-Robots-Tag: noindex`) for old WordPress and unrelated URLs (`/wp-content/*`, `/wp-includes/*`, `/wp-admin/*`, `/wp-login.php`, `/xmlrpc.php`, `/ufaq/*`, `/portfolio/*`, `/services/*`, `/shop/*`, `/cart`, `/sample-page`) so Google removes them from search cleanly.
- **Outcome / Next Step**: Push `master` to GitHub, confirm the `IndexNow Post-Deploy Ping` workflow succeeds after Vercel Production deployment, and click **Validate Fix** on `Server error (5xx)` in Google Search Console.
- **Related**: `.github/workflows/indexnow-on-deploy.yml`, `scripts/submit-indexnow.mjs`, `next.config.ts`, `src/proxy.ts`, `src/app/super-admin/env/page.tsx`, `docs/vercel_deployment.md`

### 2026-12-09 — Phase 7 Legal Pages, UK GDPR / PECR Compliance, Consent, Live Phone & Self-Service Erasure
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Implemented 7 Sole Trader UK legal pages (`/legal/*`), PECR Cookie Consent Banner + consent-gated GA4 loader, Google Search Console verification metadata hook, required un-ticked GDPR approval checkboxes on registration & photo uploads, SMTP confirmation & completion emails (`nodemailer`), Member Privacy & Data portal (`/account/privacy`, JSON data export, email-confirmed self-service erasure at `/legal/confirm-deletion`), 6-month operational / 12-month decoupled compliance proof schema (`004_gdpr_legal_compliance.sql`), Super Admin compliance log tables, and live studio telephone `07770 677150`.
- **Outcome / Next Step**: Run `supabase/migrations/004_gdpr_legal_compliance.sql` in Supabase SQL Editor and ensure SMTP credentials are active in `.env.local` / Vercel.
- **Related**: `supabase/migrations/004_gdpr_legal_compliance.sql`, `src/lib/legal/documents.ts`, `src/lib/legal/gdpr.ts`, `src/lib/email/smtp.ts`, `src/components/legal/CookieConsentBanner.tsx`, `src/components/legal/GoogleAnalyticsLoader.tsx`, `src/app/account/privacy/page.tsx`, `src/app/legal/confirm-deletion/page.tsx`, `docs/phases.md`

### 2026-12-09 — OWASP Top 10:2025 Security Audit & Hardening (`F-01`–`F-11`)
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Completed OWASP Top 10:2025 security audit (`docs/OWASP_report.md`; LLM/Agentic suites `N/A`) and remediated all 11 findings (`F-01`–`F-11`): added `supabase/migrations/003_rls_hardening.sql`, created `src/lib/security.ts` (redirect/CMS href sanitization, Web Crypto reference codes, magic-byte upload validation, structured security logging), added CSP/HSTS headers in `next.config.ts`, hardened auth session revocation (`signOut({ scope: "global" })`), prepared Stripe checkout/webhook idempotency & amount verification, and upgraded `next`/`eslint-config-next` (`16.5.1`) and `zod` (`^4.6.7`) to patch all 33 `pnpm audit` advisories.
- **Outcome / Next Step**: `003_rls_hardening.sql` applied in Supabase; `pnpm audit --audit-level=moderate` and `pnpm audit --audit-level=low` report zero vulnerabilities; `pnpm typecheck`, `pnpm lint`, and `pnpm build` passed.
- **Related**: `docs/OWASP_report.md`, `package.json`, `pnpm-lock.yaml`, `src/lib/security.ts`, `supabase/migrations/003_rls_hardening.sql`, `next.config.ts`, `src/app/auth/actions.ts`, `src/app/account/actions.ts`, `src/app/admin/actions.ts`, `src/app/api/stripe/checkout/route.ts`, `src/app/api/stripe/webhook/route.ts`

### 2026-12-09 — Phase 6 Pre-Release Hardening, Brand Audit & Vercel Deployment Prep
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Executed `purplethistleprint-release-checklist` across the repository: removed remaining stale brand/email/seed references in `README.md`, `AGENTS.md`, `src/app/login/page.tsx`, `docs/project-log.md`, and `src/app/opengraph-image.tsx`; added global HTTP security headers in `next.config.ts`; authored `docs/vercel_deployment.md`; and updated `docs/phases.md` with Phase 6 results and operator launch checklist.
- **Outcome / Next Step**: Codebase verified clean and ready to commit, push to `https://github.com/cankalsoftware/purplethistleprint.git`, deploy to Vercel, and ping `POST /api/indexnow`.
- **Related**: `docs/vercel_deployment.md`, `docs/phases.md`, `next.config.ts`, `src/app/opengraph-image.tsx`, `src/app/login/page.tsx`, `README.md`, `AGENTS.md`

### 2026-12-09 — Phase 5 Super Admin Console (`cankalsoftware.com`)
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Completed Phase 5 Super Admin Console (`/super-admin`, `/super-admin/tickets`, `/super-admin/tickets/[id]`, `/super-admin/users`, `/super-admin/env`, `/super-admin/audit`) with ticket triage and threaded replies, RBAC role promotion/demotion with last-Super-Admin lockout protection, secret-safe integration readiness + storefront Admin Portal Card visibility toggle, and immutable `audit_logs` browsing.
- **Outcome / Next Step**: Proceed to Phase 6 (live studio phone/asset polish, release checklist, GitHub push, Vercel deployment, and IndexNow submission).
- **Related**: `docs/phases.md`, `src/app/super-admin/actions.ts`, `src/lib/super-admin/queries.ts`, `src/app/super-admin/page.tsx`, `src/app/super-admin/tickets/page.tsx`, `src/app/super-admin/users/page.tsx`, `src/app/super-admin/env/page.tsx`, `src/app/super-admin/audit/page.tsx`

### 2026-12-09 — Phase 4 Admin Dashboard CMS, Order/Proof Desk, Support Tickets & Password Recovery
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Completed Phase 4 with full Store Admin workflows (`/admin`, `/admin/content`, `/admin/pages`, `/admin/products`, `/admin/orders`, `/admin/orders/[id]`, `/admin/support`, `/admin/support/[id]`), private PDF proof uploads (`order-proofs`), Member ↔ Admin replies, Admin ↔ Super Admin (`cankalsoftware.com`) support tickets (`support-attachments`), audit logging, and self-service password reset (`/forgot-password`, `/reset-password`, `/auth/callback` PKCE + OTP).
- **Outcome / Next Step**: Proceed to Phase 5 (Super Admin Console at `/super-admin` for `cankalsoftware.com` ticket resolution, RBAC user management, and audit logs).
- **Related**: `docs/phases.md`, `src/app/forgot-password/page.tsx`, `src/app/reset-password/page.tsx`, `src/app/admin/actions.ts`, `src/lib/admin/queries.ts`, `src/app/admin/content/page.tsx`, `src/app/admin/orders/[id]/page.tsx`, `src/app/admin/support/page.tsx`

### 2026-12-09 — Brand Logo, Bearsden 20+ Year Heritage, Call-for-Update Pricing & Footer Social Links CMS
- **Type**: Request
- **Status**: Implemented
- **Summary**: Updated the site logo to `public/logo.jpg` (header, footer, and page icons), replaced all displayed product/delivery GBP prices with `"Call for update"` across the storefront, configurator, Member Portal, Schema.org JSON-LD, and `llms*.txt`, updated contact email to `sales@purplethistleprint.com`, refreshed About Us and Bearsden heritage copy (20+ years local Bearsden Cross / Drymen Road printing & stationery roots with zero mentions of legacy shop names), and added live Admin management for front-page footer contact details and social media links (`/admin#footer-social`).
- **Outcome / Next Step**: Re-run `supabase/migrations/seed.sql` in Supabase SQL Editor if your database was already seeded with previous copy.
- **Related**: `public/logo.jpg`, `src/components/brand/ThistleLogo.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/portal/AdminFooterSocialEditor.tsx`, `src/app/admin/actions.ts`, `src/app/admin/page.tsx`, `src/lib/cms/defaults.ts`, `supabase/migrations/seed.sql`, `src/lib/seo.ts`, `public/llms.txt`, `public/llms-full.txt`

### 2026-12-09 — Phase 3 Member Portal, Order Workflow, Proof Approval & Hybrid Stripe GBP
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Completed Phase 3 with server-authoritative GBP print pricing (`src/lib/orders/constants.ts`), full Member Portal pages (`/account`, `/account/new`, `/account/orders/[id]`), private photo/PDF upload to `order-uploads`, visual order timeline, versioned PDF proof approve/revision workflow (`002_proof_review_sync.sql`), threaded Member ↔ Admin messaging (`order_messages`), and zero-dependency Stripe GBP Checkout + HMAC-SHA256 webhook verification (`POST /api/stripe/checkout`, `POST /api/stripe/webhook`).
- **Outcome / Next Step**: Proceed to Phase 4 (Admin Dashboard CMS editor, order/proof management, and Admin ↔ Super Admin ticket desk).
- **Related**: `docs/phases.md`, `src/app/account/actions.ts`, `src/lib/orders/queries.ts`, `src/lib/payments/stripe.ts`, `src/app/api/stripe/checkout/route.ts`, `src/app/api/stripe/webhook/route.ts`, `supabase/migrations/002_proof_review_sync.sql`

### 2026-12-09 — Phase 2 Storefront Catalogue, Print Configurator & CMS Pages/Guides
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Completed Phase 2 by adding the filterable stationery catalogue (`/products`), interactive GBP print configurator (`/products/[slug]`) with all 6 products' option groups and hybrid payment/delivery choices, dynamic CMS info pages (`/info/[slug]`) and bereavement guides (`/guides`, `/guides/[slug]`) backed by `pages`/`posts` + seed defaults, mobile navigation + FAQ accordion UX, `/account` configurator handoff banner, full SEO JSON-LD/sitemap/`llms*.txt` sync, and phase history tracking in `docs/phases.md`.
- **Outcome / Next Step**: Proceed to Phase 3 (Member Portal order submission, `order-uploads` photo upload, PDF proof review, Stripe GBP checkout, and Member ↔ Admin messaging).
- **Related**: `docs/phases.md`, `src/lib/cms/defaults.ts`, `src/lib/cms/queries.ts`, `src/components/storefront/ProductConfigurator.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/info/[slug]/page.tsx`, `src/app/guides/[slug]/page.tsx`, `src/lib/seo.ts`, `public/llms.txt`, `public/llms-full.txt`

### 2026-12-09 — AI-Ready Project Setup & SEO / AEO / GEO / IndexNow Foundation
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Bootstrapped project AI customizations (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `docs/`) and full public search/AI readiness (`src/lib/seo.ts`, Schema.org `@graph` JSON-LD, `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, `public/llms.txt`, `public/llms-full.txt`, IndexNow key file, and protected `POST /api/indexnow`). Kept `publicEnv.siteUrl` unchanged for local auth redirects while resolving canonical SEO URLs via `SEO_SITE_URL` (`https://purplethistleprint.com`).
- **Outcome / Next Step**: Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build`.
- **Related**: `AGENTS.md`, `.agents/`, `src/lib/seo.ts`, `src/app/api/indexnow/route.ts`, `public/llms.txt`, `public/llms-full.txt`

### 2026-12-09 — Phase 1 Storefront, Three-Tier RBAC & Supabase Schema
- **Type**: Decision
- **Status**: Implemented
- **Summary**: Established Next.js 16 App Router storefront with `src/proxy.ts` RBAC protection (`MEMBER`, `ADMIN`, `SUPER_ADMIN`), null-safe Supabase SSR fallback to `DEFAULT_SITE_SECTIONS` and `DEFAULT_PRODUCTS`, and a 13-table PostgreSQL schema with RLS and 4 storage buckets.
- **Outcome / Next Step**: Ready for Supabase project provisioning and `.env.local` population.
- **Related**: `src/proxy.ts`, `src/lib/auth/rbac.ts`, `src/lib/cms/queries.ts`, `supabase/migrations/001_initial_schema.sql`

---

## References & Referrals

### 2026-12-09 — Brand Heritage & Platform Oversight
- **Type**: Referral
- **Status**: Reference
- **Summary**: Purple Thistle Print (`https://purplethistleprint.com`) serves families and funeral directors across Bearsden, Glasgow, and the West of Scotland with over 20 years of local printing and stationery craftsmanship, with platform oversight and Super Admin support provided by `cankalsoftware.com` (`https://cankalsoftware.com`, `https://github.com/cankalsoftware`).
- **Outcome / Next Step**: Reflected in `README.md`, `SiteFooter.tsx`, `AdminPortalCard.tsx`, and structured data.
- **Related**: `README.md`, `src/components/layout/SiteFooter.tsx`, `src/components/storefront/AdminPortalCard.tsx`
