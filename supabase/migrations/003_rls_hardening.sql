-- ============================================================================
-- Purple Thistle Print (purplethistleprint.com)
-- Migration 003: OWASP RLS & Storage Hardening
-- ============================================================================

-- 1. Tighten MEMBER order inserts so status, payment_status, stripe_session_id,
--    and arithmetic totals cannot be forged directly via Supabase REST API.
drop policy if exists "orders_member_insert_own" on public.orders;
create policy "orders_member_insert_own"
  on public.orders for insert
  with check (
    public.current_user_role() in ('ADMIN', 'SUPER_ADMIN')
    or (
      member_id = auth.uid()
      and status = 'RECEIVED'::public.order_status
      and payment_status in (
        'PENDING'::public.payment_status,
        'AWAITING_APPROVAL'::public.payment_status
      )
      and stripe_session_id is null
      and subtotal_pence >= 0
      and delivery_pence >= 0
      and total_pence = subtotal_pence + delivery_pence
    )
  );

-- 2. Prevent non-staff users from altering immutable proof columns
--    (file_path, version_number, notes, uploaded_by, order_id) or re-reviewing
--    proofs that are no longer PENDING_REVIEW.
create or replace function public.protect_order_proofs_member_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
begin
  if auth.uid() is null then
    return new;
  end if;

  v_role := public.current_user_role();
  if v_role in ('ADMIN'::public.user_role, 'SUPER_ADMIN'::public.user_role) then
    return new;
  end if;

  if new.order_id is distinct from old.order_id
     or new.version_number is distinct from old.version_number
     or new.file_path is distinct from old.file_path
     or new.notes is distinct from old.notes
     or new.uploaded_by is distinct from old.uploaded_by then
    raise exception 'Members may only update proof review status and feedback.';
  end if;

  if old.status <> 'PENDING_REVIEW'::public.proof_status then
    raise exception 'Only pending proofs can be reviewed.';
  end if;

  if new.status not in (
    'APPROVED'::public.proof_status,
    'REVISION_REQUESTED'::public.proof_status
  ) then
    raise exception 'Invalid proof review decision.';
  end if;

  new.reviewed_by := auth.uid();
  new.reviewed_at := coalesce(new.reviewed_at, timezone('utc', now()));
  return new;
end;
$$;

drop trigger if exists trg_order_proofs_protect_columns on public.order_proofs;
create trigger trg_order_proofs_protect_columns
  before update on public.order_proofs
  for each row execute function public.protect_order_proofs_member_update();

-- 3. Enforce MIME allowlists and file size limits at the Storage bucket level
update storage.buckets
  set file_size_limit = 10485760,
      allowed_mime_types = array[
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf'
      ]
  where id in ('order-uploads', 'support-attachments');

update storage.buckets
  set file_size_limit = 15728640,
      allowed_mime_types = array[
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf'
      ]
  where id = 'order-proofs';
