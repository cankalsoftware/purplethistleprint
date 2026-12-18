# Vercel Production Deployment & Launch Runbook

Step-by-step guide to deploy **Purple Thistle Print** (`purplethistleprint.com`) from `github.com/cankalsoftware/purplethistleprint` to Vercel, wire up production Supabase and Stripe settings, update live studio details, and notify search engines via IndexNow.

---

## 1. Prerequisites

- Code pushed to `https://github.com/cankalsoftware/purplethistleprint` (branch `master`).
- Supabase PostgreSQL migrations (`001_initial_schema.sql`, `002_proof_review_sync.sql`, `003_rls_hardening.sql`, `004_gdpr_legal_compliance.sql`) and seed data (`supabase/migrations/seed.sql`) executed in the target Supabase project (see [`docs/supabase_setup.md`](supabase_setup.md)).
- `ADMIN` (`admin@purplethistleprint.com`) and `SUPER_ADMIN` (`admin@cankalsoftware.com`) accounts created and role-assigned in `public.profiles`.

---

## 2. Import Repository in Vercel

1. Sign in to Vercel and click **Add New… → Project**.
2. Import **`cankalsoftware/purplethistleprint`** from GitHub.
3. Confirm the build settings:
   - **Framework Preset:** `Next.js`
   - **Package Manager:** `pnpm` (detected from `pnpm-lock.yaml`)
   - **Install Command:** `pnpm install --frozen-lockfile`
   - **Build Command:** `pnpm build`
   - **Root Directory:** `./`

---

## 3. Configure Environment Variables (Vercel Project Settings)

Add these variables in **Vercel → Project → Settings → Environment Variables** (never commit values to Git; keep `.env.local` local only):

| Variable | Production Value / Source | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://purplethistleprint.com` | Yes |
| `NEXT_PUBLIC_SITE_NAME` | `Purple Thistle Print` | Yes |
| `NEXT_PUBLIC_ADMIN_URL` | `/admin` | Yes |
| `NEXT_PUBLIC_SHOW_ADMIN_CARD` | `true` | Yes |
| `NEXT_PUBLIC_CMS_PREVIEW_ENABLED` | `true` | Yes |
| `NEXT_PUBLIC_SUPER_ADMIN_NAME` | `cankalsoftware.com` | Yes |
| `NEXT_PUBLIC_SUPER_ADMIN_URL` | `https://cankalsoftware.com` | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase **Project Settings → API → Project URL** | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase **Project Settings → API → `anon` `public` key** | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **Project Settings → API → `service_role` secret** (server-only) | Yes |
| `INDEXNOW_KEY` | `b4f9c2e8a1d746039e5b2c8f4a71d6e0` (must match `public/b4f9c2e8a1d746039e5b2c8f4a71d6e0.txt`) | Yes |
| `INDEXNOW_ADMIN_TOKEN` | Random bearer token for scripted `POST /api/indexnow` and `/api/cron/gdpr-retention` calls | Optional |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) — consent-gated on public routes only | Optional |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console HTML meta verification token | Optional |
| `STRIPE_SECRET_KEY` | Live Stripe secret key from Stripe Dashboard | Optional (when enabling Stripe Checkout) |
| `STRIPE_WEBHOOK_SECRET` | Live Stripe webhook signing secret from Stripe Dashboard | Optional |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Live Stripe publishable key from Stripe Dashboard | Optional |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `EMAIL_FROM` | SMTP relay credentials (`Purple Thistle Print <sales@purplethistleprint.com>`) — required for GDPR self-service deletion confirmation emails | Required for Account Erasure |

You can inspect integration readiness without exposing raw secrets inside `/super-admin/env` once deployed.

---

## 4. Custom Domain, Supabase Auth URLs & Stripe Webhook

### Custom Domain (`purplethistleprint.com`)
1. In **Vercel → Project → Settings → Domains**, add `purplethistleprint.com` and `www.purplethistleprint.com`.
2. Configure DNS at your registrar as instructed by Vercel (A record for apex, CNAME for `www`), and set `www` to redirect cleanly to `https://purplethistleprint.com` so canonical URLs and `sitemap.xml` stay consistent.

### Supabase Production Redirect Allowlist
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://purplethistleprint.com`
- **Additional Redirect URLs:**
  - `https://purplethistleprint.com/auth/callback`
  - `https://purplethistleprint.com/reset-password`
  - `http://localhost:3000/auth/callback` (keep if continuing local development)
  - `http://localhost:3000/reset-password`

### Stripe Webhook (When Live Payments Are Enabled)
In **Stripe Dashboard → Developers → Webhooks**, add endpoint:
- **Endpoint URL:** `https://purplethistleprint.com/api/stripe/webhook`
- **Signing secret:** Save into Vercel `STRIPE_WEBHOOK_SECRET`.

---

## 5. Pre-Launch Studio Content & Social Updates

Before sharing `https://purplethistleprint.com` publicly, sign in as `admin@purplethistleprint.com` and visit:
- **`/admin/content#footer-social`**:
  - Verify the studio telephone (`07770 677150`) and add or update active social links (Instagram, Facebook, LinkedIn, WhatsApp, or X).
- **`/admin/products`**: Verify live imagery and descriptions; public pricing remains `"Call for update"` across storefront UI, JSON-LD, and `llms*.txt` until public price bands are introduced.

---

## 6. Post-Deploy Verification, Google Linking & IndexNow Submission

1. **Public Route & Feed Smoke Checks:**
   - Confirm `HTTP 200` on `/`, `/products`, `/info/about-us`, `/guides`, `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/llms.txt`, `/llms-full.txt`, and `/b4f9c2e8a1d746039e5b2c8f4a71d6e0.txt`.
   - Confirm security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) on `/`.
2. **RBAC Smoke Checks:**
   - Confirm unauthenticated requests to `/account`, `/account/privacy`, `/admin`, and `/super-admin` return `HTTP 307` redirects to `/login`.
3. **Google Analytics (GA4) & Google Search Console Linking:**
   - Verify `https://purplethistleprint.com` in Google Search Console (via DNS TXT record or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) and submit `https://purplethistleprint.com/sitemap.xml`.
   - Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (`G-...`) in Vercel, redeploy, confirm GA4 scripts remain blocked until **Accept All** or **Optional Analytics** is enabled in the Cookie Banner, and link the GA4 property to Search Console.
4. **Automated Post-Deploy IndexNow Submission:**
   - Every push to `master` (or `main`) automatically triggers [`.github/workflows/indexnow-on-deploy.yml`](../.github/workflows/indexnow-on-deploy.yml), waits 60s for Vercel rollout, and runs [`scripts/submit-indexnow.mjs`](../scripts/submit-indexnow.mjs) (`pnpm run indexnow:submit`, with up to 3 automatic retries) to fetch `/sitemap.xml`, verify the IndexNow key file, and submit all canonical URLs to `https://api.indexnow.org/indexnow`.
   - You can also re-run it anytime from GitHub **Actions → IndexNow Post-Deploy Ping → Run workflow**, or manually via `POST /api/indexnow` with `Authorization: Bearer <INDEXNOW_ADMIN_TOKEN>`.
