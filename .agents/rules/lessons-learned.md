# Lessons Learned

Living log of verified repository pitfalls and their fixes. Append concise entries using the template below whenever a new issue is resolved.

## Entry Template

```markdown
### YYYY-MM-DD — <Short Title>
- **Issue:** What went wrong or caused unexpected behavior.
- **Fix / Rule:** The verified solution or guardrail to follow.
- **Applies To:** File paths, routes, or commands affected.
```

---

### 2026-12-09 — Shared order/security helpers imported by Client Components must avoid `node:crypto`
- **Issue:** `src/lib/orders/constants.ts` is imported by both Server Actions and Client Components (`src/components/portal/MemberOrderForm.tsx`), so importing `node:crypto` breaks client bundling.
- **Fix / Rule:** Use standard Web Crypto (`globalThis.crypto.getRandomValues`) in `src/lib/security.ts` and `src/lib/orders/constants.ts` so utilities work identically in server and browser bundles.
- **Applies To:** `src/lib/security.ts`, `src/lib/orders/constants.ts`, `src/components/portal/MemberOrderForm.tsx`

### 2026-12-09 — Next.js 16 uses `src/proxy.ts` and must exclude `.txt`/`.xml`
- **Issue:** Next.js 16 replaces `middleware.ts` with `src/proxy.ts` (`export async function proxy(...)`). Any static or generated `.txt`/`.xml` route not excluded in `config.matcher` is intercepted by Supabase session handling.
- **Fix / Rule:** Keep `txt|xml` in `src/proxy.ts` `config.matcher` so `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, and `/<INDEXNOW_KEY>.txt` bypass proxy auth checks.
- **Applies To:** `src/proxy.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `public/`

### 2026-12-09 — Keep `localhost` out of canonical SEO & JSON-LD URLs
- **Issue:** `publicEnv.siteUrl` (`src/lib/env.ts`) defaults to `http://localhost:3000` so local auth callbacks (`src/app/auth/actions.ts`) work out of the box, which would leak `localhost` into `metadataBase`, canonical links, `sitemap.xml`, and JSON-LD if reused directly for SEO.
- **Fix / Rule:** Keep `publicEnv.siteUrl` unchanged for auth redirects and resolve SEO URLs via `SEO_SITE_URL` in `src/lib/seo.ts`, which only accepts non-localhost `https://` values and defaults to `https://purplethistleprint.com`.
- **Applies To:** `src/lib/env.ts`, `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`

### 2026-12-09 — Next.js 16 async `cookies()` and `searchParams`
- **Issue:** In Next.js 16, `cookies()` and page `searchParams` props return Promises; synchronous access breaks TypeScript compilation and runtime rendering.
- **Fix / Rule:** Always `await cookies()` (`src/lib/supabase/server.ts`) and `await searchParams` in Server Component pages (`src/app/login/page.tsx`, `src/app/register/page.tsx`).
- **Applies To:** `src/lib/supabase/server.ts`, `src/app/**/page.tsx`

### 2026-12-09 — Storefront must render without Supabase credentials
- **Issue:** Local development and CI/CD builds may run before `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured.
- **Fix / Rule:** Preserve null-safe Supabase client factories (`src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`) and the `DEFAULT_SITE_SECTIONS` / `DEFAULT_PRODUCTS` fallback in `src/lib/cms/queries.ts` so `/` renders cleanly and `pnpm build` succeeds unconfigured.
- **Applies To:** `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/cms/queries.ts`, `src/lib/cms/defaults.ts`
