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

## Upcoming Phases Roadmap

| Phase | Target Scope | Status |
| --- | --- | --- |
| **Phase 4 — Admin Dashboard (`/admin`)** | Live front-page `site_sections` CMS editor, `pages`/`posts` editor, product & pricing CRUD, order pipeline & PDF proof uploader (`order-proofs`), Member inbox, and **Message Super Admin (`cankalsoftware.com`)** ticket desk. | Planned |
| **Phase 5 — Super Admin Console (`/super-admin`)** | `cankalsoftware.com` ticket triage & resolution (`support_tickets`, `ticket_messages`), RBAC user role management (`profiles`), environment/feature flag overview, and `audit_logs` viewer. | Planned |
| **Phase 6 — Content Import, Launch & Post-Deploy Checks** | Import official Purple Thistle Print logo/details from WordPress/Facebook assets, replace placeholder studio phone, run `purplethistleprint-release-checklist`, push to `github.com/cankalsoftware`, deploy on Vercel, and submit IndexNow URLs. | Planned |
