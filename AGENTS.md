# Purple Thistle Print (`purplethistleprint.com`)

Compassionate funeral and memorial stationery printing platform rooted in Bearsden with over 20 years of local printing and stationery craftsmanship across Glasgow and the West of Scotland.

## Tech Stack & Package Manager

- **Framework:** Next.js `16.5.1` (App Router + `src/proxy.ts`), React `19.2.4`, TypeScript `5`
- **Styling & Icons:** Tailwind CSS `v4` (`@theme inline` in `src/app/globals.css`), `lucide-react`
- **Validation:** `zod`
- **Backend, Auth & Storage:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) — PostgreSQL, Auth, Storage buckets, Row-Level Security
- **Payments (Planned / Hybrid GBP £):** Stripe Checkout + *Request Proof / Pay on Approval*
- **Package Manager:** `pnpm` (locked by `pnpm-lock.yaml`)

## Verification Commands

Run these from the repository root (`pnpm` preferred):

```powershell
pnpm typecheck
pnpm lint
pnpm build
```

- If `.next` has stale type or build artifacts after moving or adding App Router files, delete `.next` (`Remove-Item -Recurse -Force .next`) and re-run `pnpm build`.
- **Windows PowerShell 5.1 gotcha:** Do **not** chain commands with `&&` or `||`. Use `;` and check `$LASTEXITCODE` (for example: `pnpm typecheck; if ($LASTEXITCODE -eq 0) { pnpm lint }`).

## Project AI Customizations & Documentation

- **Rules:** [`.agents/rules/`](.agents/rules/)
  - [architecture-and-conventions.md](.agents/rules/architecture-and-conventions.md) — Next.js 16 patterns, 3-tier RBAC, CMS seed fallback, Supabase schema, SEO/AEO/GEO/IndexNow sync
  - [brand-copy-and-public-safety.md](.agents/rules/brand-copy-and-public-safety.md) — Compassionate `en-GB` voice, theme tokens, public/private boundary, and public-repo safety
  - [governance-and-workflow.md](.agents/rules/governance-and-workflow.md) — Directory ownership map and drift-prevention maintenance rules
  - [lessons-learned.md](.agents/rules/lessons-learned.md) — Living pitfall log (append verified issues & fixes)
- **Skills:** [`.agents/skills/`](.agents/skills/)
  - [`purplethistleprint-release-checklist`](.agents/skills/purplethistleprint-release-checklist/SKILL.md)
  - [`purplethistleprint-cms-catalog-update`](.agents/skills/purplethistleprint-cms-catalog-update/SKILL.md)
- **Docs:**
  - [`docs/phases.md`](docs/phases.md) — **Phase-by-phase build log, deliverables, and verification outcomes.**
  - [`docs/supabase_setup.md`](docs/supabase_setup.md) — **Supabase setup, SQL execution order, `.env.local` config, and troubleshooting.**
  - [`docs/vercel_deployment.md`](docs/vercel_deployment.md) — **Vercel production deployment, environment variables, domain cutover, and post-deploy checks.**
  - [`docs/OWASP_report.md`](docs/OWASP_report.md) — **OWASP Top 10:2025 security audit findings and remediation log.**
  - [`docs/project-log.md`](docs/project-log.md) — **Record new key ideas, major feature requests, architectural decisions, and referrals here.**
  - [`docs/ai-customizations-guide.md`](docs/ai-customizations-guide.md) — How `AGENTS.md`, `.agents/`, and global customizations work together.
