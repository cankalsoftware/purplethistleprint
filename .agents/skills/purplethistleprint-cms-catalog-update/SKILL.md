---
name: purplethistleprint-cms-catalog-update
description: >-
  Repeatable workflow for adding or updating homepage CMS sections or funeral
  stationery products across domain types, seed defaults, SQL seed, storefront
  rendering, Schema.org JSON-LD, and llms*.txt feeds.
---

# Purple Thistle Print CMS & Catalogue Update

Follow this workflow whenever adding or modifying homepage `site_sections` or `products` in code/seed defaults.

## 1. Update Contracts & Seed Defaults

1. **`src/types/domain.ts`:** If introducing a new `section_key` or product field, update `SiteSectionKey` or `Product`.
2. **`src/lib/cms/defaults.ts`:** Update `DEFAULT_SITE_SECTIONS` or `DEFAULT_PRODUCTS` using GBP pence integers (`base_price_pence`) and calm `en-GB` copy.
3. **`supabase/seed.sql`:** Keep the SQL seed idempotent (`on conflict ... do update`) and aligned with `src/lib/cms/defaults.ts`.

## 2. Update Storefront & Structured Data

1. **`src/components/storefront/HomePageSections.tsx`:** Ensure any new `section_key` or `body_json` fields render cleanly and include `<SectionEditLink>` for CMS preview mode.
2. **`src/lib/seo.ts`:** Confirm `buildHomeJsonLd()` reflects updated product offers, Glasgow service areas, `HowTo` steps, and `FAQPage` items without emitting placeholder phone numbers.
3. **`public/llms.txt` & `public/llms-full.txt`:** Sync product names, GBP starting prices, turnaround hours, workflow steps, and FAQs so AI answer engines stay accurate.

## 3. Verify

Run:

```powershell
pnpm typecheck; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm build }
```
