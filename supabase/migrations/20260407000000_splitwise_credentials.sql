-- Per-user OAuth2 access token for Splitwise (server stores; never expose to client).

create table if not exists public.splitwise_credentials (
  user_id uuid primary key references auth.users (id) on delete cascade,
  access_token text not null,
  token_type text not null default 'Bearer',
  refresh_token text,
  updated_at timestamptz not null default now()
);

alter table public.splitwise_credentials enable row level security;

create policy "splitwise_credentials_select_own"
  on public.splitwise_credentials for select
  using (auth.uid () = user_id);

create policy "splitwise_credentials_insert_own"
  on public.splitwise_credentials for insert
  with check (auth.uid () = user_id);

create policy "splitwise_credentials_update_own"
  on public.splitwise_credentials for update
  using (auth.uid () = user_id);

create policy "splitwise_credentials_delete_own"
  on public.splitwise_credentials for delete
  using (auth.uid () = user_id);
