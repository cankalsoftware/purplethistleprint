---
name: purplethistleprint-release-checklist
description: >-
  Run pre-release git review, SEO/GEO/schema sync checks, public-repo safety
  scans, typecheck/lint/build verification, commit/PR summary drafting, and
  post-deploy IndexNow checks for Purple Thistle Print.
---

# Purple Thistle Print Release Checklist

Execute these steps before committing, merging, or deploying changes to `purplethistleprint.com`.

## 1. Review Working Tree

Run in PowerShell 5.1:

```powershell
git status -s
git diff --stat
```

Confirm no `.env.local`, `.next/`, `tsconfig.tsbuildinfo`, or scratch files are staged.

## 2. Project Sync & Hygiene Checks

1. **SEO & AI Feeds:** If public routes, `DEFAULT_PRODUCTS`, `DEFAULT_SITE_SECTIONS`, FAQs, or workflow steps changed, verify updates in:
   - `src/lib/seo.ts` (`PUBLIC_CANONICAL_ROUTES`, `INDEXNOW_URLS`, `buildHomeJsonLd`)
   - `public/llms.txt` and `public/llms-full.txt`
   - `public/b4f9c2e8a1d746039e5b2c8f4a71d6e0.txt` matches `INDEXNOW_KEY` in `.env.example`
2. **Database & Types Parity:** If `supabase/migrations/` changed, confirm `src/types/domain.ts`, `src/lib/cms/defaults.ts`, and `supabase/seed.sql` match.
3. **Public-Repo Safety Scan:** Confirm zero secrets, API keys, service-role keys, local machine paths/usernames, or placeholder phone numbers (`0141 000 0000`) appear in `AGENTS.md`, `.agents/`, `docs/`, `public/`, or `src/lib/seo.ts`.
4. **Copy & Currency:** Confirm British English (`en-GB`) spelling and GBP (`£`) formatting across public pages.

## 3. Run Verification Suite

```powershell
pnpm typecheck; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm build }
```

All three commands must exit with code `0`.

## 4. Draft Commit / PR Summary

Prepare:
- Conventional Commits title (e.g., `feat: ...`, `fix: ...`, `chore: ...`)
- `## Summary` (1–3 concise bullet points)
- `## Changed Files` (grouped by area)
- `## Verification` (exact commands run and observed results)

## 5. Post-Deploy Smoke & IndexNow Submission

After deploying to production (`https://purplethistleprint.com`):
1. Verify HTTP 200 on `/`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/llms.txt`, `/llms-full.txt`, and `/<INDEXNOW_KEY>.txt`.
2. Submit updated URLs to IndexNow via `POST https://purplethistleprint.com/api/indexnow` with an `ADMIN`/`SUPER_ADMIN` session or `Authorization: Bearer <INDEXNOW_ADMIN_TOKEN>`.
