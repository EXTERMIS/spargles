-- =====================================================================
-- Spargles forum ("The Lounge"): shared threads, tied to your Supabase
-- accounts, automatically deleted 14 days after they are posted.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> New query -> paste this
-- whole file -> Run. It is safe to run more than once.
-- =====================================================================


-- 1. The table that holds the threads ----------------------------------
create table if not exists public.forum_threads (
  id          uuid primary key default gen_random_uuid(),
  board       text not null,
  title       text not null,
  body        text not null,
  author_id   uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  created_at  timestamptz not null default now(),
  constraint forum_threads_board_ok check (board in
    ('general-site', 'bobto-games', 'spargles-programs', 'world-news', 'general', 'art')),
  constraint forum_threads_title_ok check (char_length(btrim(title)) between 1 and 90),
  constraint forum_threads_body_ok  check (char_length(btrim(body))  between 1 and 1500)
);

create index if not exists forum_threads_created_at_idx
  on public.forum_threads (created_at desc);


-- 2. How a member's name on the forum is worked out ---------------------
-- It comes from their account: the first of username / user_name /
-- display_name / full_name / name in the account's metadata, otherwise
-- the part of their email before the "@". If your usernames are stored
-- somewhere else (for example a "profiles" table), this is the ONE place
-- to change.
create or replace function public.forum_display_name(uid uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(nullif(left(btrim(coalesce(
           nullif(btrim(u.raw_user_meta_data ->> 'username'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'user_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
           nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
           'Member')), 24), ''), 'Member')
  from auth.users u
  where u.id = uid;
$$;

-- The website asks for the signed-in member's own name with this.
create or replace function public.forum_my_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.forum_display_name(auth.uid()), 'Member');
$$;

revoke all on function public.forum_display_name(uuid) from public, anon, authenticated;
revoke all on function public.forum_my_name() from public, anon;
grant execute on function public.forum_my_name() to authenticated;


-- 3. Server-side rules applied to every new thread ----------------------
-- The poster, the name and the time are filled in here from the signed-in
-- account, so nobody can post as someone else or fake a date.
-- Also limits each member to 5 new threads per hour (change 5 below).
create or replace function public.forum_threads_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'You need to be signed in to post.';
  end if;

  if (select count(*) from public.forum_threads t
       where t.author_id = uid and t.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'You can start up to 5 threads per hour. Please try again a little later.';
  end if;

  new.id          := gen_random_uuid();
  new.author_id   := uid;
  new.author_name := coalesce(public.forum_display_name(uid), 'Member');
  new.created_at  := now();
  new.title       := btrim(new.title);
  new.body        := btrim(new.body);
  return new;
end;
$$;

revoke all on function public.forum_threads_before_insert() from public, anon, authenticated;

drop trigger if exists forum_threads_before_insert on public.forum_threads;
create trigger forum_threads_before_insert
  before insert on public.forum_threads
  for each row execute function public.forum_threads_before_insert();


-- 4. Who can do what ----------------------------------------------------
-- Anyone can READ threads that are less than 14 days old. Older ones are
-- hidden the instant they pass 14 days, even before the cleanup in step 5
-- removes them. Only signed-in members can POST, and only the board, title
-- and body are theirs to set. Nobody can edit or delete through the website.
alter table public.forum_threads enable row level security;

revoke all on public.forum_threads from anon, authenticated;
grant select on public.forum_threads to anon, authenticated;
grant insert (board, title, body) on public.forum_threads to authenticated;

drop policy if exists "Read threads from the last 14 days" on public.forum_threads;
create policy "Read threads from the last 14 days"
  on public.forum_threads for select
  to anon, authenticated
  using (created_at > now() - interval '14 days');

drop policy if exists "Signed-in members can post" on public.forum_threads;
create policy "Signed-in members can post"
  on public.forum_threads for insert
  to authenticated
  with check (author_id = (select auth.uid()));


-- 5. Delete threads 14 days after they were posted ----------------------
-- Runs at 15 minutes past every hour. (This needs the pg_cron extension;
-- the next line turns it on. If Supabase says it can't, enable it in
-- Database -> Extensions -> pg_cron and run this file again.)
-- >>> CRON-START
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'forum-delete-expired-threads',
  '15 * * * *',
  $job$ delete from public.forum_threads where created_at < now() - interval '14 days' $job$
);
-- >>> CRON-END
