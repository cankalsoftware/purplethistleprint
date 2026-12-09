-- ============================================================================
-- Purple Thistle Print (purplethistleprint.com)
-- Phase 7: UK GDPR / PECR Compliance, 6-Month Operational Retention,
-- 12-Month Consent & Erasure Proof, and Live Studio Phone Sync
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Sync live studio telephone number (07770 677150) in existing CMS rows
-- ----------------------------------------------------------------------------
update public.site_sections
set body_json = jsonb_set(body_json, '{phone}', '"07770 677150"'::jsonb, true)
where section_key in ('announcement', 'footer')
  and coalesce(body_json ->> 'phone', '') in ('', '0141 000 0000');

-- ----------------------------------------------------------------------------
-- 2. Track 6-month operational retention expiry on orders
-- ----------------------------------------------------------------------------
alter table public.orders
  add column if not exists retention_expires_at timestamptz not null
  default (timezone('utc', now()) + interval '6 months');

create index if not exists idx_orders_retention_expires
  on public.orders(retention_expires_at);

-- ----------------------------------------------------------------------------
-- 3. GDPR Consent Records (12-month decoupled accountability log, Art. 7(1))
--    No foreign key cascade on user_id so minimal hashed proof survives
--    account erasure for up to 12 months.
-- ----------------------------------------------------------------------------
create table if not exists public.gdpr_consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  email_sha256 text not null,
  email_masked text not null,
  consent_type text not null check (
    consent_type in (
      'REGISTRATION',
      'PHOTO_UPLOAD',
      'COOKIE_PREFERENCE',
      'TERMS_ACCEPTANCE'
    )
  ),
  policy_version text not null,
  consented_at timestamptz not null default timezone('utc', now()),
  ip_hash text,
  user_agent_summary text,
  metadata jsonb not null default '{}'::jsonb,
  retain_until timestamptz not null default (timezone('utc', now()) + interval '12 months')
);

create index if not exists idx_gdpr_consent_user_created
  on public.gdpr_consent_records(user_id, consented_at desc);

create index if not exists idx_gdpr_consent_retain_until
  on public.gdpr_consent_records(retain_until);

alter table public.gdpr_consent_records enable row level security;

drop policy if exists "gdpr_consent_select_own" on public.gdpr_consent_records;
create policy "gdpr_consent_select_own"
  on public.gdpr_consent_records for select
  using (user_id = auth.uid());

drop policy if exists "gdpr_consent_select_super_admin" on public.gdpr_consent_records;
create policy "gdpr_consent_select_super_admin"
  on public.gdpr_consent_records for select
  using (public.current_user_role() = 'SUPER_ADMIN');

-- ----------------------------------------------------------------------------
-- 4. Self-Service Account Deletion Requests & 12-Month Erasure Confirmations
-- ----------------------------------------------------------------------------
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  user_id uuid,
  email_sha256 text not null,
  email_masked text not null,
  token_hash text,
  status text not null default 'PENDING_EMAIL_CONFIRMATION' check (
    status in (
      'PENDING_EMAIL_CONFIRMATION',
      'CONFIRMED_AND_ERASED',
      'EXPIRED',
      'CANCELLED'
    )
  ),
  requested_at timestamptz not null default timezone('utc', now()),
  token_expires_at timestamptz not null default (timezone('utc', now()) + interval '24 hours'),
  confirmed_at timestamptz,
  erasure_completed_at timestamptz,
  erased_summary jsonb not null default '{}'::jsonb,
  retain_until timestamptz not null default (timezone('utc', now()) + interval '12 months')
);

create index if not exists idx_deletion_requests_token_hash
  on public.account_deletion_requests(token_hash);

create index if not exists idx_deletion_requests_user_requested
  on public.account_deletion_requests(user_id, requested_at desc);

create index if not exists idx_deletion_requests_retain_until
  on public.account_deletion_requests(retain_until);

alter table public.account_deletion_requests enable row level security;

drop policy if exists "deletion_requests_select_own" on public.account_deletion_requests;
create policy "deletion_requests_select_own"
  on public.account_deletion_requests for select
  using (user_id = auth.uid());

drop policy if exists "deletion_requests_select_super_admin" on public.account_deletion_requests;
create policy "deletion_requests_select_super_admin"
  on public.account_deletion_requests for select
  using (public.current_user_role() = 'SUPER_ADMIN');

-- ----------------------------------------------------------------------------
-- 5. Automated Retention Housekeeping Function (6-month & 12-month windows)
-- ----------------------------------------------------------------------------
create or replace function public.purge_expired_gdpr_records()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := timezone('utc', now());
  v_deleted_consents integer := 0;
  v_deleted_deletions integer := 0;
  v_expired_tokens integer := 0;
  v_orders_past_six_months integer := 0;
begin
  delete from public.gdpr_consent_records
  where retain_until < v_now;
  get diagnostics v_deleted_consents = row_count;

  delete from public.account_deletion_requests
  where retain_until < v_now;
  get diagnostics v_deleted_deletions = row_count;

  update public.account_deletion_requests
  set status = 'EXPIRED',
      token_hash = null
  where status = 'PENDING_EMAIL_CONFIRMATION'
    and token_expires_at < v_now;
  get diagnostics v_expired_tokens = row_count;

  select count(*)::integer
  into v_orders_past_six_months
  from public.orders
  where retention_expires_at < v_now;

  return jsonb_build_object(
    'ran_at', v_now,
    'deleted_expired_consent_proofs', v_deleted_consents,
    'deleted_expired_erasure_proofs', v_deleted_deletions,
    'expired_pending_tokens', v_expired_tokens,
    'orders_due_for_six_month_purge', v_orders_past_six_months
  );
end;
$$;
