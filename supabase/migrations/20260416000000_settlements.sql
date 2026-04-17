-- Settlements: track Stripe-backed payments to settle Splitwise balances.
-- Note: Splitwise friends are not app users; creditor_user_id stores the Splitwise friend id as text.

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),

  debtor_user_id uuid not null references auth.users (id) on delete cascade,
  creditor_user_id text not null,
  creditor_display_name text,

  currency text not null default 'usd',

  base_amount numeric(12,2) not null,
  fee_amount numeric(12,2) not null,
  fixed_fee numeric(12,2) not null default 0.50,
  fee_bearer text not null check (fee_bearer in ('sender', 'recipient')),

  total_charged numeric(12,2) not null,
  payout_amount numeric(12,2) not null,

  status text not null default 'initiated' check (
    status in ('initiated', 'payment_succeeded', 'payment_failed')
  ),

  stripe_payment_intent_id text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists settlements_debtor_idx on public.settlements (debtor_user_id, created_at desc);
create index if not exists settlements_pi_idx on public.settlements (stripe_payment_intent_id);

alter table public.settlements enable row level security;

create policy "settlements_select_own_debtor"
  on public.settlements for select
  using (auth.uid() = debtor_user_id);

create policy "settlements_insert_own_debtor"
  on public.settlements for insert
  with check (auth.uid() = debtor_user_id);

create policy "settlements_update_own_debtor"
  on public.settlements for update
  using (auth.uid() = debtor_user_id);

-- Keep updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists settlements_set_updated_at on public.settlements;
create trigger settlements_set_updated_at
before update on public.settlements
for each row execute procedure public.set_updated_at();

