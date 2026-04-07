-- Stripe Customer id for saved payment methods (SetupIntent / Elements).
alter table public.profiles
  add column if not exists stripe_customer_id text unique;

comment on column public.profiles.stripe_customer_id is 'Stripe Customer id; created on first card setup.';
