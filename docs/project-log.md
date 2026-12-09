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

### 2026-12-09 — Replace Placeholder Glasgow Studio Phone Number
- **Type**: Request
- **Status**: Planned
- **Summary**: Replace the seed placeholder phone number (`0141 000 0000`) in `src/lib/cms/defaults.ts` and `supabase/seed.sql` with the live Glasgow print desk telephone number before public launch, then optionally surface `telephone` in `LocalBusiness` JSON-LD and `public/llms*.txt`.
- **Outcome / Next Step**: Intentionally omitted placeholder phone from `src/lib/seo.ts` and `public/llms*.txt` until live number is supplied.
- **Related**: `src/lib/cms/defaults.ts`, `supabase/seed.sql`, `src/lib/seo.ts`, `public/llms.txt`

### 2026-12-09 — Member, Admin CMS & Super Admin Portal CRUD Workflows
- **Type**: Idea
- **Status**: Planned
- **Summary**: Build interactive portal workflows for `/account` (order configuration, photo/wording upload to `order-uploads`, PDF proof approval/revision, messaging), `/admin` (front-page `site_sections` editor, product management, proof upload to `order-proofs`, ticket desk), and `/super-admin` (RBAC role promotion UI, ticket triage, audit log viewer), plus Stripe Checkout GBP & SMTP transactional email integration.
- **Outcome / Next Step**: Phase 1 schema, RLS policies, storage buckets, auth actions, and portal shells are in place; interactive CRUD forms and Stripe/SMTP handlers remain to be implemented.
- **Related**: `src/app/account/page.tsx`, `src/app/admin/page.tsx`, `src/app/super-admin/page.tsx`, `supabase/migrations/001_initial_schema.sql`

---

## Implemented Requests & Decisions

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
- **Summary**: Purple Thistle Print (`https://purplethistleprint.com`) continues the Glasgow funeral stationery service formerly known as Purple Edge Graphics, with platform oversight and Super Admin support provided by `cankalsoftware.com` (`https://cankalsoftware.com`, `https://github.com/cankalsoftware`).
- **Outcome / Next Step**: Reflected in `README.md`, `SiteFooter.tsx`, `AdminPortalCard.tsx`, and Schema.org `alternateName`.
- **Related**: `README.md`, `src/components/layout/SiteFooter.tsx`, `src/components/storefront/AdminPortalCard.tsx`
