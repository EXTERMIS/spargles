create table if not exists public.matches (
  code text primary key check (code ~ '^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$'),
  state jsonb not null,
  player1_id uuid not null references auth.users (id),
  player2_id uuid references auth.users (id),
  player1_online boolean not null default true,
  player2_online boolean not null default false,
  status text not null check (status in ('waiting', 'playing', 'ended')),
  started_at timestamptz,
  version integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;

revoke all on table public.matches from anon, authenticated;
grant select on table public.matches to authenticated;

drop policy if exists "Match participants can read matches" on public.matches;
create policy "Match participants can read matches"
  on public.matches
  for select
  to authenticated
  using (auth.uid() = player1_id or auth.uid() = player2_id);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'matches'
  ) then
    execute 'alter publication supabase_realtime add table public.matches';
  end if;
end
$$;
