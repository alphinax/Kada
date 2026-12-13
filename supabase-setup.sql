-- Kada Store Desk: private shared state for one shop login.
-- Run once in the Supabase SQL Editor after creating your project.
create table if not exists public.store_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.store_state enable row level security;

grant select, insert, update, delete on public.store_state to authenticated;

drop policy if exists "Shop owner can read own store state" on public.store_state;
create policy "Shop owner can read own store state"
  on public.store_state for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Shop owner can create own store state" on public.store_state;
create policy "Shop owner can create own store state"
  on public.store_state for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Shop owner can update own store state" on public.store_state;
create policy "Shop owner can update own store state"
  on public.store_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Shop owner can delete own store state" on public.store_state;
create policy "Shop owner can delete own store state"
  on public.store_state for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Enable live change notifications for devices signed into the same account.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'store_state'
  ) then
    alter publication supabase_realtime add table public.store_state;
  end if;
end
$$;
