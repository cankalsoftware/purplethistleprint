# Supabase Setup & Troubleshooting Guide — Purple Thistle Print

Complete step-by-step guide for connecting **Purple Thistle Print** (`purplethistleprint.com`) to **Supabase** (PostgreSQL, Auth, Storage, and Row-Level Security).

---

## 1. Create the Supabase Project

1. Sign up or log in at [supabase.com](https://supabase.com) (signing in with your **GitHub** account is recommended to keep GitHub, Supabase, and Vercel under one identity).
2. Create a new project:
   - **Organization:** `cankalsoftware` (or `Purple Thistle Print`)
   - **Project Name:** `purplethistleprint`
   - **Database Password:** Generate a strong password and save it in your password manager.
   - **Region:** Choose **West EU (London)** (`eu-west-2`) for lowest latency in Glasgow.
3. Wait ~1 minute for database provisioning to finish.

---

## 2. Run the SQL Migrations & Seed Files in Order

In the Supabase Dashboard left sidebar, open **SQL Editor → New query** and run each file **one by one in this exact order**:

1. **Schema, Triggers, RLS & Storage Buckets**
   - Open [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql), copy the full contents, paste into SQL Editor, and click **Run**.
   - *Expected result:* `Success. No rows returned` (creates all 13 tables, 9 enums, RLS policies, signup/role triggers, and 4 storage buckets: `cms-media`, `order-uploads`, `order-proofs`, `support-attachments`).
2. **Proof Review Auto-Sync Trigger**
   - Click **New query**, paste [`supabase/migrations/002_proof_review_sync.sql`](../supabase/migrations/002_proof_review_sync.sql), and click **Run**.
   - *Expected result:* `Success. No rows returned`.
3. **OWASP RLS & Storage Bucket Hardening**
   - Click **New query**, paste [`supabase/migrations/003_rls_hardening.sql`](../supabase/migrations/003_rls_hardening.sql), and click **Run**.
   - *Expected result:* `Success. No rows returned` (tightens `orders` insert checks, protects `order_proofs` columns, and sets storage MIME/size limits).
4. **UK GDPR Legal Compliance, Retention & Live Phone Sync**
   - Click **New query**, paste [`supabase/migrations/004_gdpr_legal_compliance.sql`](../supabase/migrations/004_gdpr_legal_compliance.sql), and click **Run**.
   - *Expected result:* `Success. No rows returned` (creates `gdpr_consent_records` and `account_deletion_requests` 12-month accountability tables, adds `orders.retention_expires_at` 6-month column, installs `purge_expired_gdpr_records()`, and updates existing `site_sections` phone fields to `07770 677150`).
5. **Default CMS Sections, Products & Guides**
   - Click **New query**, paste [`supabase/migrations/seed.sql`](../supabase/migrations/seed.sql), and click **Run**.
   - *Expected result:* `Success` (idempotent — safe to re-run whenever seed defaults are updated).

---

## 3. Configure `.env.local` (and Restart `pnpm dev`)

1. In the Supabase Dashboard, open **Project Settings → API** (or **Data API / API Keys**).
2. Copy [`.env.example`](../.env.example) to `.env.local` in the repository root and set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-or-secret-key>
   ```
   > **Note:** Both `NEXT_PUBLIC_SUPABASE_ANON_KEY` (legacy `anon` key) and Supabase's newer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` are supported by `src/lib/env.ts` (likewise `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`).
3. **Save `.env.local`** (`Ctrl+S` in your editor).
4. **Restart the Next.js dev server** (`Ctrl+C` in your terminal, then run `pnpm dev` again) so Next.js loads the updated environment variables.

---

## 4. Configure Supabase Auth Redirect URLs

In Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` *(update to `https://purplethistleprint.com` for production)*
- **Redirect URLs:** Add both:
  - `http://localhost:3000/auth/callback`
  - `https://purplethistleprint.com/auth/callback`

---

## 5. Register Accounts & Promote Admin / Super Admin

All new signups via `/register` automatically receive the `MEMBER` role via the `handle_new_user()` trigger.

1. Visit `/register` locally (`http://localhost:3000/register`) and register your store owner and `cankalsoftware.com` accounts.
2. Open Supabase **SQL Editor** and promote those accounts using their real email addresses:

```sql
update public.profiles
  set role = 'ADMIN'
  where email = 'owner@purplethistleprint.com';

update public.profiles
  set role = 'SUPER_ADMIN', company_name = 'cankalsoftware.com'
  where email = 'admin@cankalsoftware.com';
```

---

## 6. Troubleshooting: "Supabase Setup Pending" on `/login` or `/register`

If `/login` or `/register` still shows the yellow **Supabase Setup Pending** banner after adding your keys:

1. **Check that `.env.local` is saved and non-empty:** An unsaved editor tab leaves `.env.local` at `0` bytes on disk. Save the file (`Ctrl+S`) and confirm it contains `NEXT_PUBLIC_SUPABASE_URL=...` and `NEXT_PUBLIC_SUPABASE_ANON_KEY=...` with no extra quotes or spaces around `=`.
2. **Check the `NEXT_PUBLIC_` prefix:** Client-exposed variables in Next.js **must** start with `NEXT_PUBLIC_` (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Variables named `SUPABASE_URL` or `SUPABASE_ANON_KEY` without `NEXT_PUBLIC_` are ignored by `src/lib/env.ts`.
3. **Restart `pnpm dev`:** Next.js only reads `.env.local` when the server starts. Stop `pnpm dev` (`Ctrl+C`) and start it again after any edit to `.env.local`.
4. **Check file location & filename:** Ensure the file is named `.env.local` (not `.env.local.txt`) directly in the repository root alongside `package.json`.

---

## 7. Vercel Production Checklist

When deploying to Vercel:
1. Add all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables** (including `NEXT_PUBLIC_SITE_URL=https://purplethistleprint.com`).
2. Confirm Supabase **Authentication → URL Configuration** uses `https://purplethistleprint.com` as **Site URL** and includes `https://purplethistleprint.com/auth/callback` in **Redirect URLs**.
