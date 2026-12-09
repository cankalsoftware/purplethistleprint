# Purple Thistle Print (`purplethistleprint.com`) — Phase History & Outcomes

Structured phase-by-phase build log for maintainers, AI agents, and `cankalsoftware.com` platform reviews. See [`docs/project-log.md`](project-log.md) for individual architectural decisions, backlog requests, and referrals.

---

## Phase 1 — Project Scaffold, Env Config, Supabase Schema & 3-Tier RBAC
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - Initialized Next.js `16.2.9` (App Router + `src/proxy.ts`), React `19.2.4`, TypeScript `5`, Tailwind CSS `v4`, `lucide-react`, `zod`, `@supabase/supabase-js`, and `@supabase/ssr` using `pnpm`.
  - Created `.env.example` with storefront/admin/super-admin env controls (`NEXT_PUBLIC_ADMIN_URL`, `NEXT_PUBLIC_SHOW_ADMIN_CARD`, `NEXT_PUBLIC_CMS_PREVIEW_ENABLED`, `NEXT_PUBLIC_SUPER_ADMIN_NAME=cankalsoftware.com`, `NEXT_PUBLIC_SUPER_ADMIN_URL`).
  - Authored `supabase/migrations/001_initial_schema.sql` (13 tables, 9 PostgreSQL enums, `handle_new_user()` signup trigger, `prevent_non_super_admin_role_change()` trigger, `current_user_role()`, Row-Level Security policies, and 4 storage buckets: `cms-media`, `order-uploads`, `order-proofs`, `support-attachments`).
  - Authored idempotent `supabase/seed.sql` with 10 homepage `site_sections`, 6 Glasgow funeral stationery `products`, initial `product_options`, and 3 CMS `pages`.
  - Built 3-tier RBAC across `src/proxy.ts`, `src/lib/auth/rbac.ts`, Supabase Auth actions (`src/app/auth/actions.ts`, `src/app/auth/callback/route.ts`), `/login`, `/register`, and protected portal shells (`/account`, `/admin`, `/super-admin`).
  - Built CMS-driven homepage (`src/app/page.tsx`) with null-safe fallback to `DEFAULT_SITE_SECTIONS` and `DEFAULT_PRODUCTS` (`src/lib/cms/defaults.ts`) and offline-safe typography tokens (`src/app/globals.css`).
- **Verification Outcome:**
  - `pnpm exec tsc --noEmit`, `pnpm run lint`, and `pnpm run build` passed with 0 errors.
  - Smoke-tested `/`, `/login`, `/register` (`HTTP 200`) and unauthenticated redirects on `/account`, `/admin`, `/super-admin` (`HTTP 307` → `/login`).

---

## AI Customizations & SEO / AEO / GEO / IndexNow Baseline
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - Configured project AI governance in `AGENTS.md`, `.agents/rules/` (`architecture-and-conventions.md`, `brand-copy-and-public-safety.md`, `governance-and-workflow.md`, `lessons-learned.md`), `.agents/skills/` (`purplethistleprint-cms-catalog-update`, `purplethistleprint-release-checklist`), and `docs/`.
  - Added canonical SEO & Schema.org `@graph` JSON-LD helpers in `src/lib/seo.ts` (`SEO_SITE_URL` isolated from `localhost` auth redirects), `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/opengraph-image.tsx`, `public/llms.txt`, `public/llms-full.txt`, IndexNow verification `.txt`, and protected `POST /api/indexnow`.
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

---

## Phase 2 — Editable Storefront UI/UX, Print Configurator & CMS Pages/Guides
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Catalogue & Option Parity:** Expanded `src/types/domain.ts` (`CmsPage`, `CmsPost`, `DeliveryOptionInfo`), populated complete option groups (Quantity, Paper Stock/Finish, Format/Size) for all 6 products plus `DELIVERY_METHODS`, `DEFAULT_CMS_PAGES`, and `DEFAULT_CMS_POSTS` in `src/lib/cms/defaults.ts`, and synced `supabase/seed.sql`.
  - **Null-Safe CMS Queries:** Added `getAllProductsWithOptions`, `getProductBySlug`, `getPublishedPages`, `getPublishedPageBySlug`, `getPublishedPosts`, and `getPublishedPostBySlug` in `src/lib/cms/queries.ts` with automatic fallback to `defaults.ts`.
  - **Storefront UX & Configurator:** Added `RichMarkdown.tsx` (safe React Markdown renderer), `MobileNavMenu.tsx`, `FaqAccordion.tsx`, `ProductCatalogGrid.tsx` (category filter), and `ProductConfigurator.tsx` (live GBP pricing + hybrid `Request Proof / Pay on Approval` vs `Stripe Upfront` + Glasgow collection/delivery selection). Updated `SiteHeader.tsx`, `SiteFooter.tsx`, and `HomePageSections.tsx`.
  - **New Public Routes & Portal Handoff:** Created `/products`, `/products/[slug]`, `/info/[slug]` (`about-us`, `turnaround-and-delivery`, `paper-stock-guide`), `/guides`, and `/guides/[slug]`, and updated `/account` (`src/app/account/page.tsx`) to display selected configurator summary params (`await searchParams`).
  - **SEO / AEO / GEO Sync:** Expanded `PUBLIC_CANONICAL_ROUTES`, product/info/article JSON-LD builders (`buildProductJsonLd`, `buildInfoPageJsonLd`, `buildArticleJsonLd`) in `src/lib/seo.ts`, and synced `public/llms.txt` and `public/llms-full.txt` while keeping placeholder phone numbers excluded.
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors) plus HTTP route checks across all new public pages, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and protected RBAC redirects.

---

---

## Phase 3 — Ordering, Proofing, Hybrid Stripe GBP & Member Portal (`/account`)
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Domain Contracts & Server Pricing:** Expanded `src/types/domain.ts` (`Order`, `OrderItem`, `OrderProof`, `OrderMessage`, `SignedUploadFile`, `OrderWithDetails`) and created `src/lib/orders/constants.ts` with order timeline steps, status badge mappings, and server-authoritative `calculateOrderPricing(...)` (GBP pence).
  - **Database Trigger & Admin Client:** Added `supabase/migrations/002_proof_review_sync.sql` (`sync_order_status_on_proof_review()` `SECURITY DEFINER` trigger syncing `order_proofs` approvals/revisions to `orders.status`) and `src/lib/supabase/admin.ts` (`createSupabaseAdminClient()`, null-safe when unconfigured).
  - **Hybrid Stripe GBP & Webhook Verification:** Added zero-dependency `src/lib/payments/stripe.ts` (`createStripeCheckoutSession` in `gbp`, `verifyStripeWebhookSignature` HMAC-SHA256 with 300s replay check), `POST /api/stripe/checkout` (`src/app/api/stripe/checkout/route.ts`), and `POST /api/stripe/webhook` (`src/app/api/stripe/webhook/route.ts`).
  - **Member Portal Queries, Actions & UI:** Created `src/lib/orders/queries.ts` (signed 1-hour URLs for private `order-uploads` and `order-proofs` buckets), `src/app/account/actions.ts` (`createOrderAction`, `reviewProofAction`, `sendOrderMessageAction`), and portal components (`OrderStatusTimeline.tsx`, `MemberOrderForm.tsx`, `ProofReviewCard.tsx`, `OrderMessageThread.tsx`, `PayOrderButton.tsx`).
  - **Routes:** Updated `/account` (`src/app/account/page.tsx`) with live order KPIs, orders list, and configurator handoff; added `/account/new` (`src/app/account/new/page.tsx`) and `/account/orders/[id]` (`src/app/account/orders/[id]/page.tsx`).
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors).
  - Verified unauthenticated RBAC redirects (`HTTP 307` → `/login`) on `/account`, `/account/new`, and `/account/orders/...`, plus `HTTP 401` on `POST /api/stripe/checkout` and `HTTP 503`/`400` on `POST /api/stripe/webhook`.

---

## Brand Refresh & Admin Footer Social Links Update
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - Integrated `public/logo.jpg` across `ThistleLogo.tsx` (`next/image`) and `src/app/layout.tsx` metadata icons.
  - Added editable `socialLinks` in `footer.body_json`, dynamic social icons in `SiteFooter.tsx`, and a live **Footer & Social Links CMS** editor in `/admin` (`src/app/admin/actions.ts`, `AdminFooterSocialEditor.tsx`).
  - Replaced displayed GBP prices across storefront cards, product configurator, Member Portal, `Turnaround & Delivery` page, Schema.org `Offer` JSON-LD, and `llms*.txt` with `"Call for update"`.
  - Updated contact email to `sales@purplethistleprint.com`, updated `About Us` & `Bearsden & Glasgow` heritage copy to reflect over 20 years of Bearsden printing & stationery roots, and removed all legacy shop-name mentions across public pages, structured data, `llms*.txt`, and `supabase/migrations/seed.sql`.

---

## Phase 4 — Admin Dashboard (`/admin`) & Self-Service Password Recovery
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Self-Service Password Recovery:** Added `/forgot-password` (`src/app/forgot-password/page.tsx`) and `/reset-password` (`src/app/reset-password/page.tsx`) with `requestPasswordResetAction` and `updatePasswordAction` (`src/app/auth/actions.ts`), upgraded `src/app/auth/callback/route.ts` to handle both PKCE `code` and `token_hash` + `type` OTP links, linked `"Forgot your password?"` on `/login`, and disallowed `/forgot-password` and `/reset-password` in `src/app/robots.ts`.
  - **Admin Queries & Server Actions:** Added `SupportTicket` and `TicketMessage` in `src/types/domain.ts`, `src/lib/admin/queries.ts` (`getAdminDashboardStats`, `getAdminAllSections`, `getAdminPagesAndPosts`, `getAdminProducts`, `getAdminOrders`, `getAdminOrderDetail`, `getAdminSupportTickets`, `getAdminSupportTicketDetail`), and 10 RBAC-protected + audit-logged actions in `src/app/admin/actions.ts`.
  - **Admin Portal Routes & Live CMS Editors:**
    - `/admin` (`src/app/admin/page.tsx`): Live KPI cards, recent client orders list, and module navigation.
    - `/admin/content` (`src/app/admin/content/page.tsx`, `AdminSectionEditor.tsx`, `AdminFooterSocialEditor.tsx`): Live editor for every homepage `site_sections` block plus footer contact & social media links. Also wired storefront `"Edit in CMS"` shortcuts directly to `/admin/content?section=<key>`.
    - `/admin/pages` (`src/app/admin/pages/page.tsx`): Live Markdown editor for CMS Info Pages (`/info/[slug]`) and Bereavement Guides (`/guides/[slug]`).
    - `/admin/products` (`src/app/admin/products/page.tsx`): Live stationery product create/edit manager.
    - `/admin/orders` & `/admin/orders/[id]`: Status-filtered client order pipeline, signed upload downloads, stage/payment status updater, private PDF proof uploader (`order-proofs` under `<member_id>/<order_id>/...` setting `PROOF_READY`), and Member ↔ Admin messaging.
    - `/admin/support` & `/admin/support/[id]`: **Message Super Admin (`cankalsoftware.com`)** ticket desk with category/priority, screenshot attachments (`support-attachments`), and threaded conversation replies.
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors).
  - Verified `/forgot-password`, `/reset-password`, `/login`, and `/robots.txt` (`HTTP 200`), and unauthenticated redirects (`HTTP 307` → `/login`) across `/admin`, `/admin/content`, `/admin/pages`, `/admin/products`, `/admin/orders`, and `/admin/support`.

---

## Phase 5 — Super Admin Console (`/super-admin`) for `cankalsoftware.com`
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Super Admin Queries & Server Actions:** Added `AuditLogEntry` in `src/types/domain.ts`, `src/lib/super-admin/queries.ts` (`getSuperAdminOverviewStats`, `getSuperAdminUsers`, `getSuperAdminTickets`, `getSuperAdminAuditLogs`, `getEnvironmentHealthReport`), and `src/app/super-admin/actions.ts` (`updateUserRoleAction`, `updateSupportTicketStatusAction`, `replySuperAdminTicketAction`, `toggleAdminPortalCardAction`). Every action enforces `SUPER_ADMIN` role via `requireRole("SUPER_ADMIN")` and appends an immutable entry to `public.audit_logs`.
  - **Super Admin Console Routes:**
    - `/super-admin` (`src/app/super-admin/page.tsx`): Live KPI strip (Active Tickets, Registered Accounts by role, Client Orders, Audit Events), Open Admin Tickets queue, and Recent Audit Activity feed.
    - `/super-admin/tickets` & `/super-admin/tickets/[id]`: Status-filtered Admin ticket triage queue, signed `support-attachments` viewer, status/priority/assignment controls, and threaded replies (`IN_PROGRESS` / `RESOLVED`) synced back to `/admin/support`.
    - `/super-admin/users` (`src/app/super-admin/users/page.tsx`): Role-filterable RBAC user management (`MEMBER` / `ADMIN` / `SUPER_ADMIN`) with server-side self-lockout protection preventing demotion of the last remaining `SUPER_ADMIN`.
    - `/super-admin/env` (`src/app/super-admin/env/page.tsx`): Secret-safe boolean readiness dashboard for Supabase, Stripe, SMTP, and IndexNow integrations (never exposing raw secrets), plus a live toggle for storefront `site_sections.admin_portal_card.is_visible`.
    - `/super-admin/audit` (`src/app/super-admin/audit/page.tsx`): Filterable immutable system audit log viewer with actor attribution and JSON metadata inspection.
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors).
  - Verified `/`, `/products`, and `/robots.txt` (`HTTP 200`), and unauthenticated RBAC redirects (`HTTP 307` → `/login`) across `/super-admin`, `/super-admin/tickets`, `/super-admin/users`, `/super-admin/env`, and `/super-admin/audit`.

---

## Phase 6 — Pre-Release Hardening, Brand Audit & Deployment Prep
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Pre-Release Legacy & Brand Audit:** Ran full repository safety and copy audits under `.agents/skills/purplethistleprint-release-checklist/SKILL.md` (`0` secrets, tokens, or local machine paths across tracked files; `public/b4f9c2e8a1d746039e5b2c8f4a71d6e0.txt` verified against `INDEXNOW_KEY`). Removed remaining legacy brand copy, old contact email, and `alternateName` note from `README.md`, `AGENTS.md`, and `docs/project-log.md`, corrected `supabase/migrations/002_proof_review_sync.sql` + `supabase/migrations/seed.sql` guidance in `src/app/login/page.tsx`, and aligned `src/app/opengraph-image.tsx` with `"Bearsden & Glasgow · 20+ Years of Print Craftsmanship"` and `"Call for Update & Bespoke Quotes"`.
  - **HTTP Security Headers:** Added global response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`) via `headers()` in `next.config.ts`.
  - **Vercel Launch Runbook:** Created `docs/vercel_deployment.md` covering GitHub-to-Vercel import (`github.com/cankalsoftware/purplethistleprint`), environment variable checklist, custom domain DNS, Supabase production Auth redirect URLs, Stripe webhook (`/api/stripe/webhook`), `/admin/content#footer-social` live phone/social update steps, and post-deploy IndexNow submission (`POST /api/indexnow`). Updated `README.md`, `AGENTS.md`, `.agents/rules/governance-and-workflow.md`, and `docs/project-log.md`.
- **Verification Outcome:**
  - Confirmed clean public-repo secret and legacy-copy scan across `src/`, `public/`, `supabase/`, `docs/`, `.agents/`, `AGENTS.md`, `README.md`, and `.env.example`.
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors).
  - Verified production runtime (`next start`) HTTP `200` on `/`, `/products`, `/info/about-us`, `/guides`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/llms.txt`, `/llms-full.txt`, and `/b4f9c2e8a1d746039e5b2c8f4a71d6e0.txt`, confirmed `X-Content-Type-Options: nosniff` and `Referrer-Policy` headers on `/`, and confirmed unauthenticated `HTTP 307` redirects to `/login` on `/account`, `/admin`, and `/super-admin`.

---

## Phase 7 — Legal Pages, UK GDPR / PECR Compliance, Consent, Live Phone & Self-Service Erasure
- **Status:** Completed (`2026-12-09`)
- **Scope & Deliverables:**
  - **Live Studio Telephone (`07770 677150`):** Replaced seed placeholder contact number across `src/lib/cms/defaults.ts`, `SiteHeader.tsx`, `SiteFooter.tsx`, `src/app/admin/content/page.tsx`, `supabase/migrations/seed.sql`, `src/lib/seo.ts` (`LocalBusiness.telephone`), `public/llms.txt`, `public/llms-full.txt`, and `supabase/migrations/004_gdpr_legal_compliance.sql`.
  - **Database Schema & Retention Automation (`supabase/migrations/004_gdpr_legal_compliance.sql`):** Added `retention_expires_at` (6-month window) to `public.orders`; created decoupled `public.gdpr_consent_records` and `public.account_deletion_requests` tables retaining cryptographic confirmation proofs (`email_sha256`, `email_masked`, `reference_code`, `policy_version`, `retain_until` +12 months) independently of `auth.users`; configured strict Member/Super-Admin RLS policies; and added `public.purge_expired_gdpr_records()` SQL function (callable via Bearer-protected `POST /api/cron/gdpr-retention`).
  - **Full Legal Suite (`/legal` & `/legal/[slug]`):** Built `src/lib/legal/documents.ts`, `src/app/legal/page.tsx`, and `src/app/legal/[slug]/page.tsx` covering Sole Trader (`Purple Thistle Print`, Bearsden & Glasgow, no company registration number) terms and policies: `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/acceptable-use`, `/legal/artwork-and-copyright`, `/legal/returns-and-refunds`, and `/legal/data-retention`. Added Legal & Privacy links + persistent Cookie Settings trigger to `SiteFooter.tsx` and synced `/legal/*` into `src/lib/seo.ts`, `sitemap.xml`, `INDEXNOW_URLS`, and `public/llms*.txt`.
  - **PECR Cookie Banner & Consent-Gated Google Analytics / Search Console Readiness:** Built `src/components/legal/CookieConsentBanner.tsx`, `src/app/api/legal/cookie-consent/route.ts`, `src/components/legal/GoogleAnalyticsLoader.tsx`, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` wiring in `src/lib/env.ts`, `.env.example`, and `src/app/layout.tsx`. Google Analytics 4 (`_ga`, `_ga_*`) is disclosed in `/legal/privacy`, `/legal/cookies`, and `/legal/data-retention` and executes strictly after explicit opt-in consent on public routes only (never on private portals).
  - **Explicit Registration & Order Upload Consents:** Added required un-ticked GDPR approval checkboxes on `/register` (`signUpAction`) and `MemberOrderForm.tsx` (`createOrderAction`), recording timestamped `REGISTRATION` and `PHOTO_UPLOAD` consent receipts.
  - **Self-Service Data Export & Email-Confirmed Account Erasure:** Built `/account/privacy`, `GET /api/account/export`, and `/legal/confirm-deletion` backed by SMTP transactional emails (`nodemailer` via `src/lib/email/smtp.ts` using `.env.local` SMTP credentials and `replyTo = EMAIL_FROM`). Email-confirmed deletion removes private Storage files (`order-uploads`, `order-proofs`), cascades orders, deletes the `auth.users` account, writes non-PII `GDPR_ACCOUNT_ERASED` audit logs, sends a completion receipt email, and preserves the 12-month erasure confirmation proof. Added 12-month compliance proof tables to `/super-admin/audit`.
- **Verification Outcome:**
  - Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (0 errors).
  - Verified clean public-repo secret & copy scan across `src/`, `public/`, `supabase/`, `docs/`, `.agents/`, `AGENTS.md`, `README.md`, and `.env.example`.
  - Verified local production runtime (`next start`) HTTP `200` on `/legal`, all 7 `/legal/[slug]` routes, `/legal/confirm-deletion`, `/sitemap.xml`, `/llms.txt`; HTTP `307` → `/login` on `/account/privacy`; and HTTP `401` on unauthenticated `GET /api/account/export` and `POST /api/cron/gdpr-retention`.

---

## Upcoming / Post-Launch Plan — Google Analytics (GA4) & Google Search Console Linking

1. **Create GA4 Property & Configure Privacy Controls:** In Google Analytics, create a GA4 Web Stream for `https://purplethistleprint.com`, disable Google Signals and Ad Personalisation, and copy the `G-XXXXXXXXXX` Measurement ID.
2. **Verify Domain in Google Search Console:** Add `https://purplethistleprint.com` (Domain property via DNS TXT or URL-prefix property via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), then submit `https://purplethistleprint.com/sitemap.xml`.
3. **Configure Environment Variables & Redeploy:** Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in `.env.local` and Vercel Project Settings and redeploy. Verify with DevTools Network/Cookies that GA4 scripts and `_ga` cookies remain completely blocked until the user chooses **Accept All** or enables **Optional Analytics** in **Cookie Settings**.
4. **Link Search Console ↔ GA4:** In GA4 **Admin → Product Links → Search Console Links**, connect the verified `purplethistleprint.com` Search Console property to unify organic search query impressions with consent-gated storefront analytics.

---

## Post-Deploy Launch Checklist (Operator Actions)

1. Push `master` to `https://github.com/cankalsoftware/purplethistleprint.git` and import into Vercel (`pnpm`).
2. Run [`supabase/migrations/004_gdpr_legal_compliance.sql`](../supabase/migrations/004_gdpr_legal_compliance.sql) in Supabase SQL Editor.
3. Populate production environment variables from [`docs/vercel_deployment.md`](vercel_deployment.md) (including SMTP credentials, optional `NEXT_PUBLIC_GA_MEASUREMENT_ID` & `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) and attach `purplethistleprint.com` + Supabase production Auth redirect URLs.
4. Sign in to `/admin/content#footer-social` to add live studio social links (telephone `07770 677150` is pre-synced).
5. Connect Google Search Console + GA4 and run post-deploy IndexNow submission (`POST https://purplethistleprint.com/api/indexnow`).
