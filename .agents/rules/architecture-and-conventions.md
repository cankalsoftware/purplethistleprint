# Architecture & Conventions

## 1. Next.js 16 App Router Patterns

- **Request interception uses `src/proxy.ts`**, not `middleware.ts`. Its exported function is `proxy(request: NextRequest)`.
- **Public crawler and verification files** (`.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.txt`, `.xml`) **must stay excluded** in `src/proxy.ts` `config.matcher` so `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, and `/<INDEXNOW_KEY>.txt` bypass Supabase session checks.
- **Async dynamic APIs:** `cookies()` (`src/lib/supabase/server.ts`) and page `searchParams` (`src/app/login/page.tsx`, `src/app/register/page.tsx`) are asynchronous in Next.js 16 and must be `await`ed.
- **Public storefront (`src/app/page.tsx`):** Uses `export const dynamic = "force-dynamic"` so live CMS changes and authenticated CMS preview badges reflect immediately.

## 2. Three-Tier RBAC (`MEMBER` / `ADMIN` / `SUPER_ADMIN`)

Authorization is enforced across three layers—never rely on client-side checks alone:

1. **Edge / Proxy (`src/proxy.ts`):** Protects `/account`, `/admin`, and `/super-admin` prefixes via `getRequiredRoleForPath` and `hasRequiredRole`.
2. **Server Layouts & Actions (`src/lib/auth/rbac.ts`):** Protected portal layouts call `requireRole(role, nextPath)` before rendering; API routes and server actions must verify `getCurrentAuthContext()` + `hasRequiredRole(...)`.
3. **Database & Storage RLS (`supabase/migrations/001_initial_schema.sql`):** 13 tables (`profiles`, `site_sections`, `pages`, `posts`, `products`, `product_options`, `orders`, `order_items`, `order_proofs`, `order_messages`, `support_tickets`, `ticket_messages`, `audit_logs`) and 4 storage buckets (`cms-media` public; `order-uploads`, `order-proofs`, `support-attachments` private).

All `/register` signups receive `MEMBER` via the `handle_new_user()` trigger.

## 3. CMS Seed-Fallback Contract

- `src/lib/cms/queries.ts` (`getHomePageContent()`) fetches `site_sections` (`page_slug = "home"`) and active `products` from Supabase when configured, and falls back gracefully to `DEFAULT_SITE_SECTIONS` and `DEFAULT_PRODUCTS` (`src/lib/cms/defaults.ts`).
- `src/lib/supabase/server.ts` and `src/lib/supabase/client.ts` return `null` when Supabase env vars are missing so local storefront previews and unconfigured builds succeed without crashing.

## 4. Environment & SEO / AEO / GEO / IndexNow Invariants

- **Auth redirect URL vs. SEO canonical URL:** `publicEnv.siteUrl` (`src/lib/env.ts`) defaults to `http://localhost:3000` for local auth callbacks (`src/app/auth/actions.ts`). Do **not** use `localhost` for SEO canonicals, `robots.txt`, `sitemap.xml`, or JSON-LD. Always use `SEO_SITE_URL` and helpers from `src/lib/seo.ts`.
- **Single source of truth:** Public routes, `INDEXNOW_URLS`, `buildPageMetadata`, and `buildHomeJsonLd` live in `src/lib/seo.ts`.
- **Protected IndexNow API (`src/app/api/indexnow/route.ts`):** Requires either a matching `Authorization: Bearer <INDEXNOW_ADMIN_TOKEN>` (timing-safe comparison) or an authenticated `ADMIN` / `SUPER_ADMIN` session, and rejects foreign-origin URLs.
- **Sync rule:** Any change to public routes, homepage FAQs/steps, or `DEFAULT_PRODUCTS` must also update `src/lib/seo.ts`, `public/llms.txt`, and `public/llms-full.txt`.
