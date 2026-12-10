-- ============================================================
--  PRINTELLA DATABASE SETUP (Supabase)
--  Paste ALL of this into Supabase > SQL Editor > New query,
--  change YOUR-EMAIL@gmail.com at the very bottom, then tap Run.
--  Safe to run again: it won't delete your data.
-- ============================================================

-- ---------- Tables ----------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  fmt text default '',
  kind text default 'planner',
  price integer not null default 0 check (price >= 0),
  link text default '',
  image text default '',
  featured boolean not null default false,
  hidden boolean not null default false
);

create table if not exists public.finds (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  store text default '',
  price text default '',
  note text default '',
  link text not null default '',
  image text default '',
  kind text default 'other',
  hidden boolean not null default false
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default '' check (char_length(name) <= 40),
  message text not null check (char_length(message) between 1 and 300),
  hidden boolean not null default false
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  question text not null check (char_length(question) between 1 and 200),
  answer text not null default '' check (char_length(answer) <= 1500),
  sort integer not null default 0,
  hidden boolean not null default false
);

-- One row (id = 'site') holds links, payment accounts, announcement and website words.
create table if not exists public.settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Who may use the admin panel
create table if not exists public.admins (
  email text primary key
);

-- ---------- Admin check ----------
create schema if not exists private;
grant usage on schema private to anon, authenticated;
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------- Security rules (Row Level Security) ----------
alter table public.templates enable row level security;
alter table public.finds     enable row level security;
alter table public.notes     enable row level security;
alter table public.faqs      enable row level security;
alter table public.settings  enable row level security;
alter table public.admins    enable row level security;

do $$
declare t text;
begin
  foreach t in array array['templates','finds','notes','faqs'] loop
    execute format('drop policy if exists "public reads shown %1$s" on public.%1$I', t);
    execute format('create policy "public reads shown %1$s" on public.%1$I for select using (hidden = false or (select private.is_admin()))', t);
    execute format('drop policy if exists "admin manages %1$s" on public.%1$I', t);
    execute format('create policy "admin manages %1$s" on public.%1$I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

-- Anyone can post a thank-you note (shown right away; you can hide or delete it).
drop policy if exists "visitors post notes" on public.notes;
create policy "visitors post notes" on public.notes for insert to anon, authenticated
  with check (hidden = false and char_length(message) between 1 and 300 and char_length(name) <= 40);

drop policy if exists "public reads settings" on public.settings;
create policy "public reads settings" on public.settings for select using (true);
drop policy if exists "admin manages settings" on public.settings;
create policy "admin manages settings" on public.settings for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select to authenticated using ((select private.is_admin()));

-- ---------- Live updates (website refreshes by itself) ----------
do $$
declare t text;
begin
  foreach t in array array['templates','finds','notes','faqs','settings'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- File storage for pictures, QR codes and template files ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('printella', 'printella', true, 52428800)
on conflict (id) do update set public = true;

drop policy if exists "printella public read" on storage.objects;
drop policy if exists "printella admin upload" on storage.objects;
create policy "printella admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'printella' and (select private.is_admin()));
drop policy if exists "printella admin update" on storage.objects;
create policy "printella admin update" on storage.objects for update to authenticated
  using (bucket_id = 'printella' and (select private.is_admin()));
drop policy if exists "printella admin delete" on storage.objects;
create policy "printella admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'printella' and (select private.is_admin()));

-- ============================================================
--  PRINTELLA COMMUNITY (members only, ₱149 / month)
--  Members don't have accounts. Each member gets a personal code
--  from the admin panel. Visitors can't read any of these tables:
--  members only reach them through the circle_* functions below,
--  and every function checks the code, if it is disabled, if the
--  membership has expired, and that it is used on one of the
--  member's own devices (2 devices by default).
-- ============================================================
create table if not exists public.circle_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  username text not null check (username ~ '^[a-z0-9._]{3,30}$'),
  code text not null check (code ~ '^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$'),
  expires_at timestamptz not null default (now() + interval '1 month'),
  disabled boolean not null default false,
  note text not null default '' check (char_length(note) <= 300),
  last_seen timestamptz
);
-- Profile picture: '' (letter), 'preset:<name>' (a ready cute avatar) or a small photo (data: link).
alter table public.circle_members add column if not exists avatar text not null default '';
alter table public.circle_members add column if not exists max_devices integer not null default 2;
do $$ begin
  alter table public.circle_members add constraint circle_members_avatar_check check (
    avatar = '' or avatar ~ '^preset:[a-z]{2,20}$'
    or (char_length(avatar) <= 60000 and avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.circle_members add constraint circle_members_max_devices_check check (max_devices between 1 and 10);
exception when duplicate_object then null; end $$;
create unique index if not exists circle_members_username_key on public.circle_members (lower(username));
create unique index if not exists circle_members_code_key on public.circle_members (code);

-- The devices (browsers) each member has used. A code only works on max_devices of them,
-- so a shared code doesn't work for anyone else. The admin can reset this list.
create table if not exists public.circle_devices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  member_id uuid not null references public.circle_members(id) on delete cascade,
  device text not null check (device ~ '^[A-Za-z0-9_-]{16,64}$'),
  last_seen timestamptz not null default now(),
  unique (member_id, device)
);

-- Templates, updates (news) and videos for members.
create table if not exists public.circle_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'template' check (kind in ('template','update','video')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 3000),
  category text not null default '' check (char_length(category) <= 40),
  image text not null default '',
  canva_link text not null default '',
  drive_link text not null default '',
  video_link text not null default '',
  pinned boolean not null default false,
  hidden boolean not null default false
);

-- Community posts. Members' posts wait for approval; the owner's posts show right away.
create table if not exists public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  member_id uuid references public.circle_members(id) on delete cascade,
  is_admin boolean not null default false,
  category text not null default '' check (char_length(category) <= 40),
  body text not null check (char_length(body) between 1 and 2000),
  approved boolean not null default false,
  hidden boolean not null default false
);
create index if not exists circle_posts_member_idx on public.circle_posts (member_id);

-- Replies show right away (the owner can hide or delete them).
create table if not exists public.circle_comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  post_id uuid not null references public.circle_posts(id) on delete cascade,
  member_id uuid references public.circle_members(id) on delete cascade,
  is_admin boolean not null default false,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false
);
create index if not exists circle_comments_post_idx on public.circle_comments (post_id);
create index if not exists circle_comments_member_idx on public.circle_comments (member_id);

-- Cute reactions on templates, updates, videos, posts and replies.
create table if not exists public.circle_reactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  target_type text not null check (target_type in ('item','post','comment')),
  target_id uuid not null,
  reactor text not null,              -- a member id, or 'admin'
  member_id uuid references public.circle_members(id) on delete cascade,
  emoji text not null check (emoji in ('love','star','cute','aww','haha')),
  unique (target_type, target_id, reactor, emoji)
);
create index if not exists circle_reactions_member_idx on public.circle_reactions (member_id);

-- Remove reactions when the thing they were on is deleted.
create or replace function private.circle_clean_reactions()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.circle_reactions where target_type = tg_argv[0] and target_id = old.id;
  return old;
end $$;
drop trigger if exists circle_items_clean on public.circle_items;
create trigger circle_items_clean after delete on public.circle_items for each row execute function private.circle_clean_reactions('item');
drop trigger if exists circle_posts_clean on public.circle_posts;
create trigger circle_posts_clean after delete on public.circle_posts for each row execute function private.circle_clean_reactions('post');
drop trigger if exists circle_comments_clean on public.circle_comments;
create trigger circle_comments_clean after delete on public.circle_comments for each row execute function private.circle_clean_reactions('comment');

-- Only the admin can read or change these tables directly.
do $$
declare t text;
begin
  foreach t in array array['circle_members','circle_devices','circle_items','circle_posts','circle_comments','circle_reactions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin manages %1$s" on public.%1$I', t);
    execute format('create policy "admin manages %1$s" on public.%1$I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

-- Older versions of these functions (before devices were added).
drop function if exists public.circle_load(text);
drop function if exists public.circle_post(text, text, text);
drop function if exists public.circle_comment(text, uuid, text);
drop function if exists public.circle_react(text, text, uuid, text);
drop function if exists public.circle_delete_mine(text, text, uuid);
drop function if exists private.circle_member(text);

-- Find the member for a code on this device, or stop with a reason the website understands.
create or replace function private.circle_member(p_code text, p_device text)
returns public.circle_members
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; d text := btrim(coalesce(p_device, ''));
begin
  select * into m from public.circle_members
  where code = upper(btrim(coalesce(p_code, '')));
  if not found then raise exception 'circle:bad_code'; end if;
  if m.disabled then raise exception 'circle:disabled'; end if;
  if m.expires_at <= now() then raise exception 'circle:expired:%', m.expires_at; end if;
  if d !~ '^[A-Za-z0-9_-]{16,64}$' then raise exception 'circle:bad_device'; end if;
  update public.circle_devices set last_seen = now() where member_id = m.id and device = d;
  if not found then
    perform 1 from public.circle_members where id = m.id for update;  -- one new device at a time
    if (select count(*) from public.circle_devices where member_id = m.id) >= m.max_devices then
      raise exception 'circle:device_limit:%', m.max_devices;
    end if;
    insert into public.circle_devices (member_id, device) values (m.id, d);
  end if;
  return m;
end $$;
revoke all on function private.circle_member(text, text) from public, anon, authenticated;

-- Everything a member sees, in one call.
create or replace function public.circle_load(p_code text, p_device text)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; me text;
begin
  m := private.circle_member(p_code, p_device);
  me := m.id::text;
  update public.circle_members set last_seen = now() where id = m.id;
  return jsonb_build_object(
    'member', jsonb_build_object('name', m.name, 'username', m.username, 'expires_at', m.expires_at, 'avatar', m.avatar),
    -- profile pictures of members who wrote something you can see (username -> picture)
    'people', coalesce((
      select jsonb_object_agg(u.username, u.avatar) from public.circle_members u
      where u.avatar <> '' and (
        exists (select 1 from public.circle_posts p where p.member_id = u.id and not p.hidden and (p.approved or p.member_id = m.id))
        or exists (select 1 from public.circle_comments c join public.circle_posts p on p.id = c.post_id
                   where c.member_id = u.id and not c.hidden and p.approved and not p.hidden))), '{}'::jsonb),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('id', i.id, 'created_at', i.created_at, 'kind', i.kind, 'title', i.title,
        'body', i.body, 'category', i.category, 'image', i.image, 'canva_link', i.canva_link,
        'drive_link', i.drive_link, 'video_link', i.video_link, 'pinned', i.pinned)
        order by i.pinned desc, i.created_at desc)
      from public.circle_items i where not i.hidden), '[]'::jsonb),
    'posts', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'created_at', p.created_at,
        'author', case when p.is_admin then 'Printella' else coalesce(pm.username, 'member') end,
        'is_admin', p.is_admin, 'category', p.category, 'body', p.body, 'approved', p.approved,
        'mine', p.member_id = m.id) order by p.created_at desc)
      from (select * from public.circle_posts
            where not hidden and (approved or member_id = m.id)
            order by created_at desc limit 300) p
      left join public.circle_members pm on pm.id = p.member_id), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'created_at', c.created_at, 'post_id', c.post_id,
        'author', case when c.is_admin then 'Printella' else coalesce(cm.username, 'member') end,
        'is_admin', c.is_admin, 'body', c.body, 'mine', c.member_id = m.id) order by c.created_at)
      from public.circle_comments c
      join public.circle_posts p on p.id = c.post_id and p.approved and not p.hidden
      left join public.circle_members cm on cm.id = c.member_id
      where not c.hidden), '[]'::jsonb),
    'reactions', coalesce((
      select jsonb_agg(jsonb_build_object('t', r.target_type, 'id', r.target_id, 'e', r.emoji, 'n', r.n, 'mine', r.mine))
      from (select target_type, target_id, emoji, count(*) as n, bool_or(reactor = me) as mine
            from public.circle_reactions group by 1, 2, 3) r), '[]'::jsonb)
  );
end $$;

-- A member writes a post. It waits for the owner's approval.
create or replace function public.circle_post(p_code text, p_device text, p_category text, p_body text)
returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; new_id uuid; b text := btrim(coalesce(p_body, ''));
begin
  m := private.circle_member(p_code, p_device);
  if char_length(b) < 1 or char_length(b) > 2000 then raise exception 'circle:bad_text'; end if;
  if (select count(*) from public.circle_posts where member_id = m.id and not approved and not hidden) >= 5
    then raise exception 'circle:too_many_waiting'; end if;
  if (select count(*) from public.circle_posts where member_id = m.id and created_at > now() - interval '1 day') >= 10
    then raise exception 'circle:slow_down'; end if;
  insert into public.circle_posts (member_id, category, body, approved)
  values (m.id, left(btrim(coalesce(p_category, '')), 40), b, false)
  returning id into new_id;
  return new_id;
end $$;

-- A member replies to a post. Replies show right away.
create or replace function public.circle_comment(p_code text, p_device text, p_post uuid, p_body text)
returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; new_id uuid; b text := btrim(coalesce(p_body, ''));
begin
  m := private.circle_member(p_code, p_device);
  if char_length(b) < 1 or char_length(b) > 1000 then raise exception 'circle:bad_text'; end if;
  if not exists (select 1 from public.circle_posts where id = p_post and approved and not hidden)
    then raise exception 'circle:not_found'; end if;
  if (select count(*) from public.circle_comments where member_id = m.id and created_at > now() - interval '1 hour') >= 30
    then raise exception 'circle:slow_down'; end if;
  insert into public.circle_comments (post_id, member_id, body)
  values (p_post, m.id, b) returning id into new_id;
  return new_id;
end $$;

-- A member taps a reaction (tap again to take it back). Returns true when it is now on.
create or replace function public.circle_react(p_code text, p_device text, p_type text, p_id uuid, p_emoji text)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members;
begin
  m := private.circle_member(p_code, p_device);
  if p_emoji not in ('love','star','cute','aww','haha') then raise exception 'circle:not_found'; end if;
  if not (
    (p_type = 'item' and exists (select 1 from public.circle_items where id = p_id and not hidden)) or
    (p_type = 'post' and exists (select 1 from public.circle_posts where id = p_id and approved and not hidden)) or
    (p_type = 'comment' and exists (select 1 from public.circle_comments c join public.circle_posts p on p.id = c.post_id
                                    where c.id = p_id and not c.hidden and p.approved and not p.hidden))
  ) then raise exception 'circle:not_found'; end if;
  delete from public.circle_reactions
  where target_type = p_type and target_id = p_id and reactor = m.id::text and emoji = p_emoji;
  if found then return false; end if;
  insert into public.circle_reactions (target_type, target_id, reactor, member_id, emoji)
  values (p_type, p_id, m.id::text, m.id, p_emoji);
  return true;
end $$;

-- A member changes their profile picture: '' (letter), 'preset:<name>' or a small photo.
create or replace function public.circle_set_avatar(p_code text, p_device text, p_avatar text)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; a text := btrim(coalesce(p_avatar, ''));
begin
  m := private.circle_member(p_code, p_device);
  if not (a = '' or a ~ '^preset:[a-z]{2,20}$'
          or (char_length(a) <= 60000 and a ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'))
    then raise exception 'circle:bad_picture'; end if;
  update public.circle_members set avatar = a where id = m.id;
  return true;
end $$;

-- A member deletes their own post or reply (never someone else's).
create or replace function public.circle_delete_mine(p_code text, p_device text, p_type text, p_id uuid)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members;
begin
  m := private.circle_member(p_code, p_device);
  if p_type = 'post' then
    delete from public.circle_posts where id = p_id and member_id = m.id;
  elsif p_type = 'comment' then
    delete from public.circle_comments where id = p_id and member_id = m.id;
  else
    raise exception 'circle:not_found';
  end if;
  return found;
end $$;

do $$
declare f text;
begin
  foreach f in array array['circle_load(text,text)','circle_post(text,text,text,text)','circle_comment(text,text,uuid,text)',
                           'circle_react(text,text,text,uuid,text)','circle_delete_mine(text,text,text,uuid)',
                           'circle_set_avatar(text,text,text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

-- Live updates for the admin panel (visitors still can't read these tables).
do $$
declare t text;
begin
  foreach t in array array['circle_members','circle_devices','circle_items','circle_posts','circle_comments','circle_reactions'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- Your admin email (CHANGE THIS) ----------
insert into public.admins (email) values ('YOUR-EMAIL@gmail.com')
on conflict (email) do nothing;
