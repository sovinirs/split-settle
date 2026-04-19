-- Allow authenticated users to check creditor payout readiness without the service role
-- (avoids needing SUPABASE_SERVICE_ROLE_KEY for dashboard / settlement create).

create or replace function public.creditor_has_stripe_connect(p_creditor_splitwise_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select p.stripe_account_id is not null
        and btrim(p.stripe_account_id) <> ''
      from public.profiles p
      where p.splitwise_user_id = p_creditor_splitwise_id
    ),
    false
  );
$$;

revoke all on function public.creditor_has_stripe_connect(text) from public;
grant execute on function public.creditor_has_stripe_connect(text) to authenticated;
grant execute on function public.creditor_has_stripe_connect(text) to service_role;

create or replace function public.creditors_payout_ready(p_splitwise_ids text[])
returns table (splitwise_user_id text, has_connect boolean)
language sql
stable
security definer
set search_path = public
as $$
  select
    u.sw_id::text,
    coalesce(
      p.stripe_account_id is not null and btrim(p.stripe_account_id) <> '',
      false
    )
  from unnest(p_splitwise_ids) as u(sw_id)
  left join public.profiles p on p.splitwise_user_id = u.sw_id::text;
$$;

revoke all on function public.creditors_payout_ready(text[]) from public;
grant execute on function public.creditors_payout_ready(text[]) to authenticated;
grant execute on function public.creditors_payout_ready(text[]) to service_role;
