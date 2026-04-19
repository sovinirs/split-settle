-- Fixes "infinite recursion detected in policy for relation expense_participants"
-- when RLS policies on expenses <-> expense_participants reference each other.
-- Safe to apply only if you use public.expense_participants (and optionally public.expenses).

do $migration$
begin
  if to_regclass('public.expense_participants') is null then
    raise notice 'split-settle: public.expense_participants not found; skipping RLS fix.';
    return;
  end if;

  -- Collect policy names (avoid dropping if table was created without RLS policies)
  execute (
    select coalesce(
      string_agg(
        format('drop policy if exists %I on public.expense_participants;', pol.polname),
        ''
      ),
      'select 1;'
    )
    from pg_policy pol
    join pg_class cls on cls.oid = pol.polrelid
    join pg_namespace nsp on nsp.oid = cls.relnamespace
    where nsp.nspname = 'public'
      and cls.relname = 'expense_participants'
  );

  -- Membership / ownership set without triggering RLS (definer = migration role, bypasses RLS).
  create or replace function public.expense_ids_visible_to_session()
  returns setof uuid
  language plpgsql
  security definer
  set search_path = public
  stable
  as $fn$
  begin
    return query
    select ep.expense_id
    from public.expense_participants ep
    where ep.user_id = (select auth.uid());

    if to_regclass('public.expenses') is not null then
      return query
      select e.id
      from public.expenses e
      where e.user_id = (select auth.uid());
    end if;
  end;
  $fn$;

  revoke all on function public.expense_ids_visible_to_session() from public;
  grant execute on function public.expense_ids_visible_to_session() to authenticated;
  grant execute on function public.expense_ids_visible_to_session() to service_role;

  alter table public.expense_participants enable row level security;

  create policy expense_participants_select_visible
    on public.expense_participants
    for select
    to authenticated
    using (expense_id in (select public.expense_ids_visible_to_session()));

  create policy expense_participants_insert_own
    on public.expense_participants
    for insert
    to authenticated
    with check (user_id = (select auth.uid()));

  create policy expense_participants_update_own
    on public.expense_participants
    for update
    to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id = (select auth.uid()));

  create policy expense_participants_delete_own
    on public.expense_participants
    for delete
    to authenticated
    using (user_id = (select auth.uid()));
end;
$migration$;

comment on function public.expense_ids_visible_to_session() is
  'Returns expense ids the current user may see (participant or owner). Used to break RLS recursion.';
