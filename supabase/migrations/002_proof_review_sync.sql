-- ============================================================================
-- Purple Thistle Print (purplethistleprint.com)
-- Migration 002: Sync order status automatically when a Member reviews a proof
-- ============================================================================

create or replace function public.sync_order_status_on_proof_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'APPROVED'::public.proof_status then
      update public.orders
        set status = 'APPROVED'::public.order_status
        where id = new.order_id
          and status not in (
            'PRINTING'::public.order_status,
            'READY_FOR_COLLECTION'::public.order_status,
            'DISPATCHED'::public.order_status,
            'COMPLETED'::public.order_status,
            'CANCELLED'::public.order_status
          );
    elsif new.status = 'REVISION_REQUESTED'::public.proof_status then
      update public.orders
        set status = 'DESIGNING'::public.order_status
        where id = new.order_id
          and status not in (
            'PRINTING'::public.order_status,
            'READY_FOR_COLLECTION'::public.order_status,
            'DISPATCHED'::public.order_status,
            'COMPLETED'::public.order_status,
            'CANCELLED'::public.order_status
          );
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_sync_order_status_on_proof_review on public.order_proofs;
create trigger trg_sync_order_status_on_proof_review
  after update of status on public.order_proofs
  for each row execute function public.sync_order_status_on_proof_review();
