-- =====================================================================
-- Spargles forum ("The Lounge"): shared threads and replies, tied to your
-- Supabase accounts, automatically deleted 14 days after the thread is posted.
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

-- The profile picture (a file name like "owl.svg") the poster had when they posted.
alter table public.forum_threads add column if not exists author_avatar text;


-- 1b. The table that holds the replies ---------------------------------
-- A reply belongs to one thread and is deleted with it. Same 1500 character
-- limit as the first post of a thread.
create table if not exists public.forum_replies (
  id            uuid primary key default gen_random_uuid(),
  thread_id     uuid not null references public.forum_threads (id) on delete cascade,
  body          text not null,
  author_id     uuid not null references auth.users (id) on delete cascade,
  author_name   text not null,
  author_avatar text,
  created_at    timestamptz not null default now(),
  constraint forum_replies_body_ok check (char_length(btrim(body)) between 1 and 1500)
);

create index if not exists forum_replies_thread_idx
  on public.forum_replies (thread_id, created_at);


-- 2. How a member's name on the forum is worked out ---------------------
-- It comes from their account: the first of display_name / username /
-- user_name / full_name / name in the account's metadata. Members with
-- none of these can't post until they set a username. Emails are never shown. If your usernames are stored
-- somewhere else (for example a "profiles" table), this is the ONE place
-- to change.
create or replace function public.forum_display_name(uid uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case when n.name ~ '^[A-Za-z0-9_. -]{3,15}$' then n.name end   -- same rule as the website
  from (select btrim(coalesce(
           nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'username'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'user_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
           nullif(btrim(u.raw_user_meta_data ->> 'name'), ''))) as name
        from auth.users u
        where u.id = uid) n;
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


-- 2b. How a member's profile picture on the forum is worked out ---------
-- The main site stores the chosen picture in the account's metadata as
-- "avatar" (a file name from /Assets/profile-images/). Two safety rules:
--   * the value must look like a plain image file name (no folders, no links);
--   * the admin-only pictures only count for people listed in public.admins.
--     KEEP THE LIST BELOW THE SAME AS SPARGLES_ADMIN_AVATARS in the main
--     site's Dependencies/js/avatars.js.
-- Anything else comes back empty and the forum shows the first letter of the
-- name instead.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- already on if you made it earlier; no effect then

-- The profile page asks "am I an admin?": members may read their own row only.
grant select on public.admins to authenticated;
drop policy if exists "Read own admin row" on public.admins;
create policy "Read own admin row"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.forum_display_avatar(uid uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
           when a.file is null then null
           when a.file !~ '^[A-Za-z0-9_-]{1,40}\.(svg|png|jpg|jpeg|webp|gif)$' then null
           when a.file = any (array['MrMb.png', 'BOB.jpg', 'BEAT.jpg', 'violager.png', 'murphy.png'])
                and not exists (select 1 from public.admins ad where ad.user_id = uid) then null
           else a.file
         end
  from (select u.raw_user_meta_data ->> 'avatar' as file from auth.users u where u.id = uid) a;
$$;

-- The website asks for the signed-in member's own picture with this.
create or replace function public.forum_my_avatar()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select public.forum_display_avatar(auth.uid());
$$;

revoke all on function public.forum_display_avatar(uuid) from public, anon, authenticated;
revoke all on function public.forum_my_avatar() from public, anon;
grant execute on function public.forum_my_avatar() to authenticated;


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
  new.author_name := public.forum_display_name(uid);
  if new.author_name is null then
    raise exception 'You need a username of 3 to 15 plain characters. Set one from View profile on spargles.com.';
  end if;
  new.author_avatar := public.forum_display_avatar(uid);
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


-- 3b. Server-side rules applied to every new reply ----------------------
-- Same idea as for threads: poster, name, picture and time come from the
-- signed-in account. Each member can post up to 20 replies per hour
-- (change 20 below).
create or replace function public.forum_replies_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'You need to be signed in to reply.';
  end if;

  if (select count(*) from public.forum_replies r
       where r.author_id = uid and r.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'You can post up to 20 replies per hour. Please try again a little later.';
  end if;

  new.id            := gen_random_uuid();
  new.author_id     := uid;
  new.author_name   := public.forum_display_name(uid);
  if new.author_name is null then
    raise exception 'You need a username of 3 to 15 plain characters. Set one from View profile on spargles.com.';
  end if;
  new.author_avatar := public.forum_display_avatar(uid);
  new.created_at    := now();
  new.body          := btrim(new.body);
  return new;
end;
$$;

revoke all on function public.forum_replies_before_insert() from public, anon, authenticated;

drop trigger if exists forum_replies_before_insert on public.forum_replies;
create trigger forum_replies_before_insert
  before insert on public.forum_replies
  for each row execute function public.forum_replies_before_insert();

-- Give the threads that were posted before this update their pictures too.
update public.forum_threads
   set author_avatar = public.forum_display_avatar(author_id)
 where author_avatar is null;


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
  with check (
    author_id = (select auth.uid())
    and coalesce((select auth.jwt() ->> 'is_anonymous')::boolean, false) = false   -- no anonymous (guest) users
  );


-- Replies follow the same rules: anyone can read the replies of a thread they
-- can see, only signed-in members can reply (to a thread that is still
-- visible), and only the thread and the text are theirs to set. Nobody can
-- edit or delete a reply through the website.
alter table public.forum_replies enable row level security;

revoke all on public.forum_replies from anon, authenticated;
grant select on public.forum_replies to anon, authenticated;
grant insert (thread_id, body) on public.forum_replies to authenticated;

drop policy if exists "Read replies of visible threads" on public.forum_replies;
create policy "Read replies of visible threads"
  on public.forum_replies for select
  to anon, authenticated
  using (exists (select 1 from public.forum_threads t where t.id = thread_id));

drop policy if exists "Signed-in members can reply" on public.forum_replies;
create policy "Signed-in members can reply"
  on public.forum_replies for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and coalesce((select auth.jwt() ->> 'is_anonymous')::boolean, false) = false
    and exists (select 1 from public.forum_threads t where t.id = thread_id)
  );


-- 5. Delete threads 14 days after they were posted ----------------------
-- Their replies are deleted along with them. Runs at 15 minutes past every
-- hour. (This needs the pg_cron extension;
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