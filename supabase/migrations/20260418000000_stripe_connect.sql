-- Stripe Connect (Express) + Splitwise identity for routing payouts to creditors.
-- Settlements: payout transfer tracking (separate charges + transfers).

alter table public.profiles
  add column if not exists stripe_account_id text unique,
  add column if not exists splitwise_user_id text;

create unique index if not exists profiles_splitwise_user_id_key
  on public.profiles (splitwise_user_id)
  where splitwise_user_id is not null;

comment on column public.profiles.stripe_account_id is 'Stripe Connect Express account id for receiving payouts.';
comment on column public.profiles.splitwise_user_id is 'Splitwise user id (get_current_user.id) to match settlement creditor_user_id.';

alter table public.settlements
  add column if not exists payout_status text not null default 'pending'
    check (payout_status in ('pending', 'sent', 'failed'));

alter table public.settlements
  add column if not exists stripe_transfer_id text;

comment on column public.settlements.payout_status is 'Transfer to creditor Connect account: pending, sent, failed.';
comment on column public.settlements.stripe_transfer_id is 'Stripe Transfer id (tr_...) for audit.';

alter table public.settlements drop constraint if exists settlements_status_check;

alter table public.settlements add constraint settlements_status_check check (
  status in ('initiated', 'payment_succeeded', 'payment_failed', 'completed')
);
