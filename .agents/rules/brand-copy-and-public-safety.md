# Brand Copy, Visual Tokens & Public-Repo Safety

## 1. Brand Voice & British English (`en-GB`)

- **Brand:** Purple Thistle Print (`purplethistleprint.com`), rooted in Bearsden, Glasgow with over 20 years of local printing and stationery heritage. **Never** mention any legacy shop name (such as "Purple Edge Graphics") on any public page, structured data, AI feed, or seed file.
- **Tone:** Calm, dignified, compassionate, and dependable. Avoid aggressive urgency, slang, or promotional hype; emphasize personal care, free digital PDF proofing, and dependable 24-hour / same-day Glasgow turnaround.
- **Locale & Currency:** Always use British English (`en-GB`, e.g., *personalise*, *acknowledgements*, *crematoria*) and format all prices in GBP (`£`) via `formatGbpFromPence` in `src/lib/cms/defaults.ts`.

## 2. Tailwind CSS v4 Theme Tokens (`src/app/globals.css`)

Use the established `@theme inline` tokens rather than ad-hoc hex colors:

- Brand purples: `thistle-950`, `thistle-900`, `thistle-700`, `thistle-500`, `thistle-100`, `thistle-50`
- Neutrals & accent: `parchment`, `parchment-deep`, `ink`, `stone`, `memorial-gold`
- Typography: `font-sans` and `font-serif`

## 3. Public vs. Private Surface Boundaries

- **Public & Indexable:** `/` (storefront, products, how it works, Glasgow service areas, testimonials, FAQ), `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/llms.txt`, `/llms-full.txt`, and the IndexNow key `.txt` file.
- **Non-indexable (`noindex, nofollow` + disallowed in `robots.ts`):** `/login`, `/register`, `/account`, `/admin`, `/super-admin`, `/auth/*`, `/api/*`.
- **Admin Portal Card visibility:** Controlled via `NEXT_PUBLIC_SHOW_ADMIN_CARD` (`publicEnv.showAdminCard`) and `site_sections.admin_portal_card.is_visible`.

## 4. Public-Repo Safety (Strict)

- **Never** commit real secrets, API keys, service-role keys, Stripe secrets, SMTP credentials, bearer tokens, local machine paths, local usernames, or private/internal subdomains in code, `.agents/`, `docs/`, or `public/`.
- Keep `.env.example` free of real credentials (`INDEXNOW_KEY` is intentionally public for domain ownership verification at `/<key>.txt`; `INDEXNOW_ADMIN_TOKEN` must remain empty in `.env.example`).
- **Studio contact details:** Public contact channels are `sales@purplethistleprint.com` and `07770 677150` (`+447770677150`), rooted in Bearsden & Greater Glasgow, Scotland (Sole Trader).
- **Legal & GDPR surface:** `/legal` and `/legal/[slug]` (7 compliance pages) are public and indexable; `/legal/confirm-deletion` and `/account/privacy` are `noindex, nofollow`.
