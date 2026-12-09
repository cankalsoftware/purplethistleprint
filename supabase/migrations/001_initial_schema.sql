-- ============================================================================
-- Purple Thistle Print (purplethistleprint.com)
-- Phase 1 Initial Schema, Triggers, Row-Level Security (RLS) & Storage
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('MEMBER', 'ADMIN', 'SUPER_ADMIN');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.order_status as enum (
    'RECEIVED',
    'DESIGNING',
    'PROOF_READY',
    'APPROVED',
    'PRINTING',
    'READY_FOR_COLLECTION',
    'DISPATCHED',
    'COMPLETED',
    'CANCELLED'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.payment_method as enum ('STRIPE_UPFRONT', 'PAY_ON_PROOF_APPROVAL');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.payment_status as enum ('PENDING', 'AWAITING_APPROVAL', 'PAID', 'REFUNDED');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.delivery_method as enum (
    'GLASGOW_COLLECTION',
    'GLASGOW_LOCAL_DELIVERY',
    'UK_COURIER'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.proof_status as enum ('PENDING_REVIEW', 'APPROVED', 'REVISION_REQUESTED');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.ticket_category as enum (
    'DESIGN_CHANGE',
    'FRONTEND_ISSUE',
    'BACKEND_ISSUE',
    'FEATURE_REQUEST'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.ticket_priority as enum ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.ticket_status as enum ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
exception
  when duplicate_object then null;
end $$;

-- ----------------------------------------------------------------------------
-- 2. Shared Timestamp Trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Tables (13 core tables)
-- ----------------------------------------------------------------------------

-- 3.1 profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  company_name text,
  role public.user_role not null default 'MEMBER',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper function to fetch the authenticated user's role safely in RLS
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() limit 1;
$$;

-- Auto-create profile row on Supabase Auth signup (always defaults to MEMBER)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, company_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'company_name', '')), ''),
    'MEMBER'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-SUPER_ADMIN users from elevating or altering roles via API/RLS
create or replace function public.prevent_non_super_admin_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_role public.user_role;
begin
  if new.role is distinct from old.role then
    -- Allow direct SQL / service-role administrative migrations where auth.uid() is null
    if auth.uid() is null then
      return new;
    end if;

    v_actor_role := public.current_user_role();
    if v_actor_role is distinct from 'SUPER_ADMIN'::public.user_role then
      raise exception 'Only SUPER_ADMIN may modify user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_protect_role on public.profiles;
create trigger trg_profiles_protect_role
  before update on public.profiles
  for each row execute function public.prevent_non_super_admin_role_change();

-- 3.2 site_sections (100% CMS-editable storefront blocks)
create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  page_slug text not null default 'home',
  title text not null default '',
  heading text not null default '',
  subheading text not null default '',
  body_json jsonb not null default '{}'::jsonb,
  cta_label text,
  cta_href text,
  secondary_cta_label text,
  secondary_cta_href text,
  media_urls jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_site_sections_page_sort
  on public.site_sections(page_slug, sort_order);

create trigger trg_site_sections_updated_at
  before update on public.site_sections
  for each row execute function public.set_updated_at();

-- 3.3 pages (CMS pages)
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_md text not null default '',
  meta_title text,
  meta_description text,
  is_published boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- 3.4 posts (CMS blog / bereavement stationery guides)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_md text not null default '',
  cover_image_url text,
  is_published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- 3.5 products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  short_description text not null,
  description text not null default '',
  base_price_pence integer not null check (base_price_pence >= 0),
  turnaround_hours integer not null default 24 check (turnaround_hours > 0),
  badge text,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_active_featured
  on public.products(is_active, is_featured, sort_order);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 3.6 product_options
create table if not exists public.product_options (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  option_group text not null,
  label text not null,
  value text not null,
  price_delta_pence integer not null default 0,
  is_default boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_options_product
  on public.product_options(product_id, option_group, sort_order);

create trigger trg_product_options_updated_at
  before update on public.product_options
  for each row execute function public.set_updated_at();

-- 3.7 orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  member_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'RECEIVED',
  payment_method public.payment_method not null default 'PAY_ON_PROOF_APPROVAL',
  payment_status public.payment_status not null default 'AWAITING_APPROVAL',
  delivery_method public.delivery_method not null default 'GLASGOW_COLLECTION',
  subtotal_pence integer not null default 0 check (subtotal_pence >= 0),
  delivery_pence integer not null default 0 check (delivery_pence >= 0),
  total_pence integer not null default 0 check (total_pence >= 0),
  stripe_session_id text,
  deceased_name text,
  service_date date,
  service_venue text,
  delivery_address jsonb,
  customer_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_member_created
  on public.orders(member_id, created_at desc);

create index if not exists idx_orders_status
  on public.orders(status, created_at desc);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 3.8 order_items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  selected_options jsonb not null default '{}'::jsonb,
  unit_price_pence integer not null default 0 check (unit_price_pence >= 0),
  line_total_pence integer not null default 0 check (line_total_pence >= 0),
  uploaded_asset_paths jsonb not null default '[]'::jsonb,
  custom_wording text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_order_items_order
  on public.order_items(order_id);

-- 3.9 order_proofs
create table if not exists public.order_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  version_number integer not null default 1 check (version_number > 0),
  file_path text not null,
  notes text,
  status public.proof_status not null default 'PENDING_REVIEW',
  member_feedback text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (order_id, version_number)
);

create trigger trg_order_proofs_updated_at
  before update on public.order_proofs
  for each row execute function public.set_updated_at();

-- 3.10 order_messages (Member <-> Admin threaded messages)
create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  attachment_paths jsonb not null default '[]'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_order_messages_order_created
  on public.order_messages(order_id, created_at asc);

-- 3.11 support_tickets (Admin <-> Super Admin cankalsoftware.com)
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  created_by uuid not null references public.profiles(id) on delete restrict,
  assigned_to uuid references public.profiles(id) on delete set null,
  subject text not null,
  description text not null,
  category public.ticket_category not null default 'DESIGN_CHANGE',
  priority public.ticket_priority not null default 'MEDIUM',
  status public.ticket_status not null default 'OPEN',
  page_reference text,
  screenshot_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_support_tickets_status_created
  on public.support_tickets(status, created_at desc);

create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

-- 3.12 ticket_messages
create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  attachment_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_ticket_messages_ticket_created
  on public.ticket_messages(ticket_id, created_at asc);

-- 3.13 audit_logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_created
  on public.audit_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- 4. Enable Row-Level Security (RLS) on All 13 Tables
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_sections enable row level security;
alter table public.pages enable row level security;
alter table public.posts enable row level security;
alter table public.products enable row level security;
alter table public.product_options enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_proofs enable row level security;
alter table public.order_messages enable row level security;
alter table public.support_tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.audit_logs enable row level security;

-- ----------------------------------------------------------------------------
-- 5. RLS Policies
-- ----------------------------------------------------------------------------

-- profiles
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "profiles_update_own_or_super_admin"
  on public.profiles for update
  using (
    id = auth.uid()
    or public.current_user_role() = 'SUPER_ADMIN'
  )
  with check (
    id = auth.uid()
    or public.current_user_role() = 'SUPER_ADMIN'
  );

-- site_sections
create policy "site_sections_public_read_visible"
  on public.site_sections for select
  using (
    is_visible = true
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "site_sections_admin_insert"
  on public.site_sections for insert
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "site_sections_admin_update"
  on public.site_sections for update
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "site_sections_admin_delete"
  on public.site_sections for delete
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- pages
create policy "pages_public_read_published"
  on public.pages for select
  using (
    is_published = true
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "pages_admin_write"
  on public.pages for all
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- posts
create policy "posts_public_read_published"
  on public.posts for select
  using (
    is_published = true
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "posts_admin_write"
  on public.posts for all
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- products
create policy "products_public_read_active"
  on public.products for select
  using (
    is_active = true
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "products_admin_write"
  on public.products for all
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- product_options
create policy "product_options_public_read_active"
  on public.product_options for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_options.product_id
        and (p.is_active = true or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "product_options_admin_write"
  on public.product_options for all
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- orders
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (
    member_id = auth.uid()
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "orders_member_insert_own"
  on public.orders for insert
  with check (
    member_id = auth.uid()
    or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "orders_admin_update"
  on public.orders for update
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "orders_super_admin_delete"
  on public.orders for delete
  using (public.current_user_role() = 'SUPER_ADMIN');

-- order_items
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.member_id = auth.uid() or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "order_items_insert_own_or_admin"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.member_id = auth.uid() or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "order_items_admin_update"
  on public.order_items for update
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- order_proofs
create policy "order_proofs_select_own_or_admin"
  on public.order_proofs for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_proofs.order_id
        and (o.member_id = auth.uid() or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "order_proofs_admin_insert"
  on public.order_proofs for insert
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "order_proofs_member_review_or_admin"
  on public.order_proofs for update
  using (
    public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    or exists (
      select 1 from public.orders o
      where o.id = order_proofs.order_id
        and o.member_id = auth.uid()
    )
  )
  with check (
    public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    or exists (
      select 1 from public.orders o
      where o.id = order_proofs.order_id
        and o.member_id = auth.uid()
    )
  );

-- order_messages
create policy "order_messages_select_own_or_admin"
  on public.order_messages for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_messages.order_id
        and (o.member_id = auth.uid() or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "order_messages_insert_participant"
  on public.order_messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.orders o
      where o.id = order_messages.order_id
        and (o.member_id = auth.uid() or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
    )
  );

create policy "order_messages_admin_update"
  on public.order_messages for update
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'))
  with check (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

-- support_tickets (Admin <-> Super Admin)
create policy "support_tickets_admin_or_super_select"
  on public.support_tickets for select
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "support_tickets_admin_or_super_insert"
  on public.support_tickets for insert
  with check (
    created_by = auth.uid()
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

create policy "support_tickets_super_admin_update"
  on public.support_tickets for update
  using (public.current_user_role() = 'SUPER_ADMIN')
  with check (public.current_user_role() = 'SUPER_ADMIN');

-- ticket_messages
create policy "ticket_messages_admin_or_super_select"
  on public.ticket_messages for select
  using (public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'));

create policy "ticket_messages_admin_or_super_insert"
  on public.ticket_messages for insert
  with check (
    sender_id = auth.uid()
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

-- audit_logs
create policy "audit_logs_super_admin_select"
  on public.audit_logs for select
  using (public.current_user_role() = 'SUPER_ADMIN');

create policy "audit_logs_staff_insert"
  on public.audit_logs for insert
  with check (
    auth.uid() is not null
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

-- ----------------------------------------------------------------------------
-- 6. Storage Buckets & Policies
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('cms-media', 'cms-media', true),
  ('order-uploads', 'order-uploads', false),
  ('order-proofs', 'order-proofs', false),
  ('support-attachments', 'support-attachments', false)
on conflict (id) do nothing;

-- cms-media: public read, ADMIN/SUPER_ADMIN write
create policy "cms_media_public_read"
  on storage.objects for select
  using (bucket_id = 'cms-media');

create policy "cms_media_admin_write"
  on storage.objects for all
  using (
    bucket_id = 'cms-media'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  )
  with check (
    bucket_id = 'cms-media'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

-- order-uploads: member uploads under <user_id>/..., ADMIN/SUPER_ADMIN full access
create policy "order_uploads_owner_or_admin_read"
  on storage.objects for select
  using (
    bucket_id = 'order-uploads'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    )
  );

create policy "order_uploads_owner_or_admin_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'order-uploads'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    )
  );

-- order-proofs: ADMIN/SUPER_ADMIN upload, owning member (<member_id>/<order_id>/...) read
create policy "order_proofs_owner_or_admin_read"
  on storage.objects for select
  using (
    bucket_id = 'order-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    )
  );

create policy "order_proofs_admin_write"
  on storage.objects for all
  using (
    bucket_id = 'order-proofs'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  )
  with check (
    bucket_id = 'order-proofs'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );

-- support-attachments: ADMIN & SUPER_ADMIN only
create policy "support_attachments_staff_only"
  on storage.objects for all
  using (
    bucket_id = 'support-attachments'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  )
  with check (
    bucket_id = 'support-attachments'
    and public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
  );
