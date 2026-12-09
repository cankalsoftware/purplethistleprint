# Governance & Workflow

## 1. Directory Ownership Map

| Directory / File | Ownership & Responsibility |
| --- | --- |
| `src/app/` | Next.js App Router pages, layouts, auth callbacks, `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`, and API routes (`api/indexnow/`). |
| `src/components/` | UI components grouped by domain (`brand/`, `layout/`, `portal/`, `storefront/`). |
| `src/lib/` | Server/browser utilities (`auth/`, `cms/`, `supabase/`, `env.ts`, `seo.ts`). |
| `src/types/` | Shared TypeScript domain contracts (`src/types/domain.ts`). |
| `src/proxy.ts` | Next.js 16 request proxy for Supabase session refresh and RBAC route protection. |
| `public/` | Static crawler and AI-readability assets (`llms.txt`, `llms-full.txt`, IndexNow key `.txt`). |
| `supabase/` | Database schema, triggers, RLS policies, storage bucket definitions (`migrations/`), and idempotent seed data (`seed.sql`). |
| `docs/` | Human & maintainer documentation (`phases.md`, `supabase_setup.md`, `vercel_deployment.md`, `project-log.md`, `ai-customizations-guide.md`). |
| `.agents/` | Project-scoped AI rules (`.agents/rules/`) and on-demand skills (`.agents/skills/`). |

## 2. Drift-Prevention Maintenance Rules

1. **Schema & Seed Parity:** When altering enums, tables, or `site_sections` / `products` columns in `supabase/migrations/`, keep `src/types/domain.ts`, `src/lib/cms/defaults.ts`, and `supabase/seed.sql` aligned.
2. **SEO & AI Feed Parity:** When adding public routes, changing product pricing/turnaround, or editing FAQ/workflow sections in `src/lib/cms/defaults.ts`, update `src/lib/seo.ts` (`PUBLIC_CANONICAL_ROUTES` / JSON-LD), `public/llms.txt`, and `public/llms-full.txt` in the same change.
3. **Decision & Phase Logging (`docs/project-log.md`, `docs/phases.md`):** Record major feature requests, architectural decisions, backlog ideas, and external referrals in `docs/project-log.md`, and record phase deliverables and verification outcomes in `docs/phases.md`.
4. **Pitfall Logging (`.agents/rules/lessons-learned.md`):** Whenever a non-obvious framework, build, RLS, or environment pitfall is uncovered and resolved, append a concise entry to `.agents/rules/lessons-learned.md`.
5. **Budget Hygiene:** Keep `.agents/rules/*.md` brief and declarative; place multi-step checklists and procedures inside `.agents/skills/*/SKILL.md`.
