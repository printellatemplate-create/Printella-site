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
-- Category for Printella Finds (Photo paper, Bond paper, ...). Added later, so add it to older databases too.
alter table public.finds add column if not exists category text default '';
alter table public.finds drop constraint if exists finds_category_len;
alter table public.finds add constraint finds_category_len check (char_length(category) <= 40);
-- On/off for the "Perfect for" button of each find.
alter table public.finds add column if not exists show_for boolean not null default true;

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default '' check (char_length(name) <= 40),
  message text not null check (char_length(message) between 1 and 300),
  hidden boolean not null default false
);
alter table public.notes add column if not exists style text not null default 'paper';
alter table public.notes drop constraint if exists notes_style_check;
alter table public.notes add constraint notes_style_check check (style in ('paper','sticky','letter','cloud','heart','star'));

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

-- Personalize requests ("✨ Personalize" form on the website)
create table if not exists public.custom_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product text not null check (char_length(product) between 1 and 80),
  message text not null check (char_length(message) between 1 and 1000),
  pieces integer check (pieces is null or pieces between 1 and 100000),
  needed_by date,
  contact text not null check (char_length(contact) between 3 and 200),
  status text not null default 'new' check (status in ('new','talking','done')),
  hidden boolean not null default false
);
alter table public.custom_requests enable row level security;
drop policy if exists "visitors send requests" on public.custom_requests;
create policy "visitors send requests" on public.custom_requests for insert to anon, authenticated
  with check (status = 'new' and hidden = false);
drop policy if exists "admin manages requests" on public.custom_requests;
create policy "admin manages requests" on public.custom_requests for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
grant insert on public.custom_requests to anon, authenticated;
grant select, update, delete on public.custom_requests to authenticated;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'custom_requests') then
    alter publication supabase_realtime add table public.custom_requests;
  end if;
end $$;

-- ---------- Your admin email (CHANGE THIS) ----------
insert into public.admins (email) values ('YOUR-EMAIL@gmail.com')
on conflict (email) do nothing;
-- ---------- Customer photos wall and template poll ----------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  image text not null default '',
  caption text not null default '' check (char_length(caption) <= 120),
  hidden boolean not null default false
);
alter table public.photos enable row level security;
drop policy if exists "public reads shown photos" on public.photos;
create policy "public reads shown photos" on public.photos for select using (hidden = false or (select private.is_admin()));
drop policy if exists "admin manages photos" on public.photos;
create policy "admin manages photos" on public.photos for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Poll votes: anyone can vote, nobody but the admin can read single votes; totals come from poll_counts().
create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  poll text not null check (char_length(poll) between 1 and 40),
  choice int not null check (choice between 0 and 5)
);
create index if not exists poll_votes_poll_idx on public.poll_votes (poll);
alter table public.poll_votes enable row level security;
drop policy if exists "visitors vote" on public.poll_votes;
create policy "visitors vote" on public.poll_votes for insert to anon, authenticated with check (true);
drop policy if exists "admin manages votes" on public.poll_votes;
create policy "admin manages votes" on public.poll_votes for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create or replace function public.poll_counts(p text)
returns table (choice int, votes bigint)
language sql stable security definer set search_path = ''
as $$ select v.choice, count(*) from public.poll_votes v where v.poll = p group by v.choice $$;
revoke all on function public.poll_counts(text) from public;
grant execute on function public.poll_counts(text) to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'photos') then
    alter publication supabase_realtime add table public.photos;
  end if;
end $$;

-- ---------- Visitor counter (anonymous: a random id per browser, where they came from, phone or computer) ----------
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  visitor text not null check (char_length(visitor) between 1 and 40),
  source text not null default '' check (char_length(source) <= 40),
  device text not null default '' check (char_length(device) <= 20)
);
create index if not exists visits_created_idx on public.visits (created_at);
alter table public.visits enable row level security;
drop policy if exists "visitors are counted" on public.visits;
create policy "visitors are counted" on public.visits for insert to anon, authenticated with check (true);
drop policy if exists "admin reads visits" on public.visits;
create policy "admin reads visits" on public.visits for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
-- visit_stats(): totals for the admin Visitors tab (admin only). See the live database for the full function body.
-- Approximate visitor location (country, province, city; never the IP). visit_stats() also returns
-- 'countries', 'places' and 'located' (last 30 days, counted per visitor).
alter table public.visits add column if not exists country text not null default '' check (char_length(country) <= 60);
alter table public.visits add column if not exists region text not null default '' check (char_length(region) <= 60);
alter table public.visits add column if not exists city text not null default '' check (char_length(city) <= 60);
-- Owner's own visits (counted separately as 'mine' in visit_stats(); customer numbers leave them out)
alter table public.visits add column if not exists is_owner boolean not null default false;

-- ===== Shop tools (sale price, popular, orders, reviews, mailing list) =====
-- Sale price on templates (empty = no sale)
alter table public.templates add column if not exists sale_price integer check (sale_price is null or sale_price >= 0);

-- Template views (for "Popular" ribbons and the admin's most viewed list)
create table if not exists public.template_views (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  template_id text not null check (char_length(template_id) between 1 and 64),
  visitor text not null default '' check (char_length(visitor) <= 64)
);
alter table public.template_views enable row level security;
drop policy if exists "visitors add views" on public.template_views;
create policy "visitors add views" on public.template_views for insert to anon, authenticated with check (true);
drop policy if exists "admin manages views" on public.template_views;
create policy "admin manages views" on public.template_views for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create index if not exists template_views_created on public.template_views (created_at);

create or replace function public.popular_templates()
returns table (template_id text, views bigint)
language sql stable security definer set search_path = ''
as $$
  select v.template_id, count(distinct case when v.visitor = '' then v.id::text else v.visitor end) as views
  from public.template_views v
  where v.created_at > now() - interval '60 days'
  group by v.template_id
  order by views desc
  limit 50
$$;
revoke all on function public.popular_templates() from public;
grant execute on function public.popular_templates() to anon, authenticated;

-- Orders (admin writes; buyers look up their own by @username)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 40),
  item text not null default '' check (char_length(item) <= 120),
  status text not null default 'received' check (status in ('received','paid','making','sent','done')),
  note text not null default '' check (char_length(note) <= 300),
  hidden boolean not null default false
);
alter table public.orders enable row level security;
drop policy if exists "admin manages orders" on public.orders;
create policy "admin manages orders" on public.orders for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create or replace function private.touch_updated() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function private.touch_updated();

create or replace function public.order_lookup(u text)
returns table (item text, status text, note text, updated_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select o.item, o.status, o.note, o.updated_at
  from public.orders o
  where char_length(trim(u)) >= 2
    and lower(regexp_replace(o.name, '^@+', '')) = lower(regexp_replace(trim(u), '^@+', ''))
    and not o.hidden
  order by o.created_at desc
  limit 10
$$;
revoke all on function public.order_lookup(text) from public;
grant execute on function public.order_lookup(text) to anon, authenticated;

-- Reviews (visitors post; they stay hidden until the admin approves)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  template_id text not null default '' check (char_length(template_id) <= 64),
  name text not null default '' check (char_length(name) <= 40),
  stars integer not null default 5 check (stars between 1 and 5),
  message text not null default '' check (char_length(message) <= 400),
  hidden boolean not null default true
);
alter table public.reviews enable row level security;
drop policy if exists "public reads approved reviews" on public.reviews;
create policy "public reads approved reviews" on public.reviews for select to public using (hidden = false or (select private.is_admin()));
drop policy if exists "visitors post reviews" on public.reviews;
create policy "visitors post reviews" on public.reviews for insert to anon, authenticated with check (hidden = true and char_length(message) >= 1);
drop policy if exists "admin manages reviews" on public.reviews;
create policy "admin manages reviews" on public.reviews for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Mailing list ("Join our list")
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contact text not null check (char_length(contact) between 3 and 100),
  hidden boolean not null default false
);
alter table public.subscribers enable row level security;
drop policy if exists "visitors join list" on public.subscribers;
create policy "visitors join list" on public.subscribers for insert to anon, authenticated with check (hidden = false);
drop policy if exists "admin manages subscribers" on public.subscribers;
create policy "admin manages subscribers" on public.subscribers for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

do $$
declare t text;
begin
  foreach t in array array['orders','reviews','subscribers'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ===== Email campaigns (admin > Email). Sending is done by the Supabase function send-email
-- (Resend; secret RESEND_API_KEY). Full SQL was applied as migration "email_campaigns":
-- subscribers.unsub_token / unsubscribed, unique lower(contact), email-only insert rule,
-- tables campaigns (admin only) and campaign_recipients (who already got each campaign).

-- ===== Downloads (admin > Visitors): template_views.action = 'download' or 'buy' (old rows 'view').
-- download_stats() (admin only) returns 30-day totals, top downloads, top Buy now taps and the latest 25
-- taps with the visitor's approximate place and device. Applied as migration "template_download_stats".
alter table public.template_views add column if not exists action text not null default 'view' check (action in ('view','download','buy'));

-- ============================================================
-- Planner (Dec 2026): private planners for small-business printers.
-- The admin gives each person a code (admin > Planner codes).
-- Plans are read and saved only through the planner_* functions with the right code.
-- ============================================================
create table if not exists public.planner_users (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default '',
  email text not null default '',
  code text not null,
  active boolean not null default true,
  hidden boolean not null default false,
  last_used_at timestamptz
);
create unique index if not exists planner_users_code_key on public.planner_users ((upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g'))));
create unique index if not exists planner_users_email_key on public.planner_users (lower(email)) where email <> '';
alter table public.planner_users enable row level security;
drop policy if exists "admin manages planner users" on public.planner_users;
create policy "admin manages planner users" on public.planner_users for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
revoke all on public.planner_users from anon;
grant select, insert, update, delete on public.planner_users to authenticated;

create table if not exists public.planner_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.planner_users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists planner_items_user_idx on public.planner_items(user_id);
alter table public.planner_items enable row level security;
revoke all on public.planner_items from anon, authenticated;

-- Wrong-code attempts (hashed connection id, kept 1 day): 10 wrong tries in 15 minutes blocks that
-- connection, and 200 wrong tries in 10 minutes from everyone pauses guessing for all.
create table if not exists private.planner_attempts (who text not null, at timestamptz not null default now());
create index if not exists planner_attempts_idx on private.planner_attempts(who, at);
create index if not exists planner_attempts_at_idx on private.planner_attempts(at);

create or replace function private.planner_who() returns text
language sql stable set search_path = '' as $$
  select md5('printella-planner:' || coalesce(split_part(coalesce(current_setting('request.headers', true), '{}')::jsonb ->> 'x-forwarded-for', ',', 1), 'unknown'));
$$;

-- Returns the user id for a code, or null (a wrong try is recorded; no raise, so it is kept).
create or replace function private.planner_check(p_code text) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  w text := private.planner_who();
  k text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  uid uuid;
begin
  if (select count(*) from private.planner_attempts a where a.who = w and a.at > now() - interval '15 minutes') >= 10
     or (select count(*) from private.planner_attempts a where a.at > now() - interval '10 minutes') >= 200 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  select u.id into uid from public.planner_users u
    where u.active and upper(regexp_replace(u.code, '[^A-Za-z0-9]', '', 'g')) = k and length(k) >= 8;
  if uid is null then
    insert into private.planner_attempts(who) values (w);
    delete from private.planner_attempts where at < now() - interval '1 day';
  end if;
  return uid;
end $$;

create or replace function public.planner_open(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code); nm text;
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  update public.planner_users set last_used_at = now() where id = uid returning name into nm;
  return jsonb_build_object('name', nm, 'items', coalesce((
    select jsonb_agg(i.data || jsonb_build_object('id', i.id) order by i.created_at)
    from public.planner_items i where i.user_id = uid), '[]'::jsonb));
end $$;

create or replace function public.planner_save(p_code text, p_item jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code); iid uuid; d jsonb;
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  if jsonb_typeof(p_item) is distinct from 'object' or length(p_item::text) > 6000 then return jsonb_build_object('error', 'too_big'); end if;
  d := p_item - 'id';
  begin iid := nullif(p_item ->> 'id', '')::uuid; exception when others then iid := null; end;
  if iid is not null then
    update public.planner_items set data = d, updated_at = now() where id = iid and user_id = uid;
    if found then return jsonb_build_object('id', iid); end if;
  end if;
  if (select count(*) from public.planner_items where user_id = uid) >= 2000 then return jsonb_build_object('error', 'too_many_items'); end if;
  insert into public.planner_items(user_id, data) values (uid, d) returning id into iid;
  return jsonb_build_object('id', iid);
end $$;

create or replace function public.planner_delete(p_code text, p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code);
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  delete from public.planner_items where id = p_id and user_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- Admin: how many plans each person has (not what they wrote).
create or replace function public.planner_counts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  return coalesce((select jsonb_object_agg(user_id, n) from (select user_id, count(*) n from public.planner_items group by user_id) s), '{}'::jsonb);
end $$;

revoke all on function private.planner_check(text), private.planner_who() from public, anon, authenticated;
revoke all on function public.planner_open(text), public.planner_save(text, jsonb), public.planner_delete(text, uuid), public.planner_counts() from public;
grant execute on function public.planner_open(text), public.planner_save(text, jsonb), public.planner_delete(text, uuid) to anon, authenticated;
grant execute on function public.planner_counts() to authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planner_users') then
    alter publication supabase_realtime add table public.planner_users;
  end if;
end $$;

-- Planner usernames (Dec 2026): visitors choose a username on the website, then message the shop.
-- A request lasts 1 hour; after that the username is free again unless the admin already made its code.
create unique index if not exists planner_users_name_key on public.planner_users (lower(name)) where name <> '';
create table if not exists public.planner_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  username text not null,
  who text not null default '',
  hidden boolean not null default false
);
create index if not exists planner_requests_user_idx on public.planner_requests (lower(username));
alter table public.planner_requests enable row level security;
drop policy if exists "admin manages planner requests" on public.planner_requests;
create policy "admin manages planner requests" on public.planner_requests for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
revoke all on public.planner_requests from anon;
grant select, delete on public.planner_requests to authenticated;

create or replace function public.planner_request(p_username text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  w text := private.planner_who();
  u text := lower(trim(coalesce(p_username, '')));
  r record;
begin
  u := regexp_replace(u, '^@', '');
  if u !~ '^[a-z0-9._]{3,20}$' then return jsonb_build_object('error', 'bad_name'); end if;
  delete from public.planner_requests where created_at < now() - interval '1 hour';
  if exists (select 1 from public.planner_users p where lower(p.name) = u) then return jsonb_build_object('error', 'taken'); end if;
  select * into r from public.planner_requests q where lower(q.username) = u limit 1;
  if found then
    if r.who = w then return jsonb_build_object('ok', true, 'username', u, 'expires_at', r.created_at + interval '1 hour'); end if;
    return jsonb_build_object('error', 'taken');
  end if;
  if (select count(*) from public.planner_requests q where q.who = w) >= 3
     or (select count(*) from public.planner_requests) >= 100 then
    return jsonb_build_object('error', 'too_many');
  end if;
  insert into public.planner_requests(username, who) values (u, w) returning * into r;
  return jsonb_build_object('ok', true, 'username', u, 'expires_at', r.created_at + interval '1 hour');
end $$;
revoke all on function public.planner_request(text) from public;
grant execute on function public.planner_request(text) to anon, authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planner_requests') then
    alter publication supabase_realtime add table public.planner_requests;
  end if;
end $$;

-- Planner usernames are free-form (Dec 2026): any 2 to 30 characters; same name in other capitals counts as taken.
create or replace function public.planner_request(p_username text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  w text := private.planner_who();
  u text := regexp_replace(trim(coalesce(p_username, '')), '\s+', ' ', 'g');
  r record;
begin
  if char_length(u) < 2 or char_length(u) > 30 or u ~ '[[:cntrl:]]' then return jsonb_build_object('error', 'bad_name'); end if;
  delete from public.planner_requests where created_at < now() - interval '1 hour';
  if exists (select 1 from public.planner_users p where lower(p.name) = lower(u)) then return jsonb_build_object('error', 'taken'); end if;
  select * into r from public.planner_requests q where lower(q.username) = lower(u) limit 1;
  if found then
    if r.who = w then return jsonb_build_object('ok', true, 'username', r.username, 'expires_at', r.created_at + interval '1 hour'); end if;
    return jsonb_build_object('error', 'taken');
  end if;
  if (select count(*) from public.planner_requests q where q.who = w) >= 3
     or (select count(*) from public.planner_requests) >= 100 then
    return jsonb_build_object('error', 'too_many');
  end if;
  insert into public.planner_requests(username, who) values (u, w) returning * into r;
  return jsonb_build_object('ok', true, 'username', u, 'expires_at', r.created_at + interval '1 hour');
end $$;
revoke all on function public.planner_request(text) from public;
grant execute on function public.planner_request(text) to anon, authenticated;

-- Planner instant mode (Dec 2026): admin > Planner codes > "Instant". A visitor gets a code right away.
-- Only works while settings.data.planner.mode = 'instant'. Limits: 3 new planners per connection a day, 60 an hour overall.
create table if not exists private.planner_claims (who text not null, at timestamptz not null default now());
create index if not exists planner_claims_idx on private.planner_claims(who, at);
create or replace function private.planner_new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()); s text := ''; i int := 0; n int;
begin
  while char_length(s) < 8 and i < 32 loop
    n := get_byte(b, i); i := i + 1;
    if n < 248 then s := s || substr(abc, (n % 31) + 1, 1); end if;
  end loop;
  return 'PLAN-' || substr(s, 1, 4) || '-' || substr(s, 5, 4);
end $$;
create or replace function public.planner_claim(p_username text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  w text := private.planner_who();
  u text := regexp_replace(trim(coalesce(p_username, '')), '\s+', ' ', 'g');
  c text; tries int := 0;
begin
  if coalesce((select s.data -> 'planner' ->> 'mode' from public.settings s where s.id = 'site'), 'message') <> 'instant' then
    return jsonb_build_object('error', 'not_instant');
  end if;
  if char_length(u) < 2 or char_length(u) > 30 or u ~ '[[:cntrl:]]' then return jsonb_build_object('error', 'bad_name'); end if;
  delete from public.planner_requests where created_at < now() - interval '1 hour';
  if exists (select 1 from public.planner_users p where lower(p.name) = lower(u))
     or exists (select 1 from public.planner_requests q where lower(q.username) = lower(u) and q.who <> w) then
    return jsonb_build_object('error', 'taken');
  end if;
  -- The shop owner (logged in as admin on this browser) can practice without a limit.
  if not private.is_admin() and (
     (select count(*) from private.planner_claims a where a.who = w and a.at > now() - interval '1 day') >= 3
     or (select count(*) from private.planner_claims a where a.at > now() - interval '1 hour') >= 60) then
    return jsonb_build_object('error', 'too_many');
  end if;
  loop
    c := private.planner_new_code(); tries := tries + 1;
    begin
      insert into public.planner_users(name, email, code, active) values (u, '', c, true);
      exit;
    exception when unique_violation then
      if exists (select 1 from public.planner_users p where lower(p.name) = lower(u)) then return jsonb_build_object('error', 'taken'); end if;
      if tries >= 5 then return jsonb_build_object('error', 'failed'); end if;
    end;
  end loop;
  delete from public.planner_requests q where lower(q.username) = lower(u);
  if not private.is_admin() then insert into private.planner_claims(who) values (w); end if;
  delete from private.planner_claims where at < now() - interval '2 days';
  return jsonb_build_object('ok', true, 'username', u, 'code', c);
end $$;
revoke all on function private.planner_new_code() from public, anon, authenticated;
revoke all on function public.planner_claim(text) from public;
grant execute on function public.planner_claim(text) to anon, authenticated;

-- More thank-you note card styles (Dec 2026)
alter table public.notes drop constraint if exists notes_style_check;
alter table public.notes add constraint notes_style_check check (style in ('paper','sticky','letter','cloud','heart','star','grid','kraft','polaroid','gingham','berry','chalk','bubble','ticket'));

-- Planner receipts (Dec 2026): each planner user's saved receipts, for history and weekly totals.
create table if not exists public.planner_receipts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.planner_users(id) on delete cascade,
  no int not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, no)
);
create index if not exists planner_receipts_user_idx on public.planner_receipts(user_id);
alter table public.planner_receipts enable row level security;
revoke all on public.planner_receipts from anon, authenticated;

create or replace function public.planner_receipts_list(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code);
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(r.data || jsonb_build_object('id', r.id, 'no', r.no) order by r.no desc)
    from public.planner_receipts r where r.user_id = uid), '[]'::jsonb));
end $$;

create or replace function public.planner_receipt_save(p_code text, p_item jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code); rid uuid; d jsonb; n int;
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  if jsonb_typeof(p_item) is distinct from 'object' or length(p_item::text) > 8000 then return jsonb_build_object('error', 'too_big'); end if;
  d := p_item - 'id' - 'no';
  begin rid := nullif(p_item ->> 'id', '')::uuid; exception when others then rid := null; end;
  if rid is not null then
    update public.planner_receipts set data = d, updated_at = now() where id = rid and user_id = uid returning no into n;
    if found then return jsonb_build_object('id', rid, 'no', n); end if;
  end if;
  if (select count(*) from public.planner_receipts where user_id = uid) >= 5000 then return jsonb_build_object('error', 'too_many_items'); end if;
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select coalesce(max(r.no), 0) + 1 into n from public.planner_receipts r where r.user_id = uid;
  insert into public.planner_receipts(user_id, no, data) values (uid, n, d) returning id into rid;
  return jsonb_build_object('id', rid, 'no', n);
end $$;

create or replace function public.planner_receipt_delete(p_code text, p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.planner_check(p_code);
begin
  if uid is null then return jsonb_build_object('error', 'bad_code'); end if;
  delete from public.planner_receipts where id = p_id and user_id = uid;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.planner_receipts_list(text), public.planner_receipt_save(text, jsonb), public.planner_receipt_delete(text, uuid) from public;
grant execute on function public.planner_receipts_list(text), public.planner_receipt_save(text, jsonb), public.planner_receipt_delete(text, uuid) to anon, authenticated;

-- ===== Template sets, cart orders, Wise (added 2026-12-07) =====
-- templates: price_usd / sale_usd (own dollar prices; empty = peso price converted with settings.usdRate.rate), gallery (extra sample
-- pictures, the cover is templates.image), items ([{id,name,price,usd,image}]) and sell_items (sell items one by one).
alter table public.templates add column if not exists price_usd numeric(8,2) check (price_usd is null or price_usd >= 0);
alter table public.templates add column if not exists sale_usd numeric(8,2) check (sale_usd is null or sale_usd >= 0);
alter table public.templates add column if not exists gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array');
alter table public.templates add column if not exists items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array');
alter table public.templates add column if not exists sell_items boolean not null default false;
-- Video tutorial (Google Drive link) showing how to put the template together. Shown on the website for free and paid templates.
alter table public.templates add column if not exists video text not null default '' check (char_length(video) <= 500);

-- Paid file links (whole set + each item): admin only. Uploaded files are "paid-files:<path>" in the private bucket.
create table if not exists public.template_files (
  template_id uuid primary key references public.templates(id) on delete cascade,
  set_link text not null default '' check (char_length(set_link) <= 1000),
  item_links jsonb not null default '{}'::jsonb check (jsonb_typeof(item_links) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.template_files enable row level security;
drop policy if exists "admin manages template files" on public.template_files;
create policy "admin manages template files" on public.template_files for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Website orders (cart + receipt). Admin > Orders: Approve & send (send-email action 'deliver') or Reject ('reject').
alter table public.orders add column if not exists email text not null default '' check (char_length(email) <= 120);
alter table public.orders add column if not exists items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array');
alter table public.orders add column if not exists total numeric(10,2) not null default 0;
alter table public.orders add column if not exists currency text not null default 'PHP' check (currency in ('PHP','USD'));
alter table public.orders add column if not exists method text not null default '' check (char_length(method) <= 40);
alter table public.orders add column if not exists reference text not null default '' check (char_length(reference) <= 80);
alter table public.orders add column if not exists receipt text not null default '' check (char_length(receipt) <= 300);
alter table public.orders add column if not exists promo text not null default '' check (char_length(promo) <= 40);
alter table public.orders add column if not exists source text not null default 'admin' check (source in ('admin','web'));
alter table public.orders add column if not exists delivered_at timestamptz;
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check (status in ('received','paid','making','sent','done','rejected'));
alter table public.orders drop constraint if exists orders_name_check;
alter table public.orders add constraint orders_name_check check (char_length(name) between 1 and 60);
alter table public.orders drop constraint if exists orders_item_check;
alter table public.orders add constraint orders_item_check check (char_length(item) <= 600);

-- Private storage: paid template files (admin only) and buyers' receipts (buyers upload, only the admin reads)
insert into storage.buckets (id, name, public, file_size_limit)
values ('paid-files', 'paid-files', false, 52428800)
on conflict (id) do update set public = false;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 6291456, array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 6291456, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "paid files admin" on storage.objects;
create policy "paid files admin" on storage.objects for all to authenticated
  using (bucket_id = 'paid-files' and (select private.is_admin()))
  with check (bucket_id = 'paid-files' and (select private.is_admin()));
drop policy if exists "buyers upload receipts" on storage.objects;
create policy "buyers upload receipts" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'receipts' and name ~ '^r/[0-9a-z-]{20,60}\.(jpg|jpeg|png|webp|heic|heif|pdf)$');
drop policy if exists "admin reads receipts" on storage.objects;
create policy "admin reads receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (select private.is_admin()));
drop policy if exists "admin deletes receipts" on storage.objects;
create policy "admin deletes receipts" on storage.objects for delete to authenticated
  using (bucket_id = 'receipts' and (select private.is_admin()));

-- Currency of a payment method shown on the website (settings.payMethods[].currency, hidden ones skipped)
create or replace function private.order_currency(p_method text) returns text
language sql stable security definer set search_path = '' as $$
  select case when coalesce(m->>'currency','') = 'USD' then 'USD' else 'PHP' end
  from public.settings s, jsonb_array_elements(coalesce(s.data->'payMethods','[]'::jsonb)) m
  where s.id = 'site' and m->>'name' = p_method and coalesce(m->>'off','false') <> 'true'
  limit 1
$$;
revoke all on function private.order_currency(text) from public;

-- Visitors place an order. Prices come from the templates here, never from the browser.
-- p_cart: [{"t":"<template id>","i":"<item id, or empty for the whole template/set>"}]. Returns the order number.
create or replace function public.place_order(p_name text, p_email text, p_method text, p_reference text, p_receipt text, p_promo text, p_cart jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_cur text; c jsonb; t public.templates%rowtype; it jsonb;
  v_items jsonb := '[]'::jsonb; v_total numeric := 0; v_price numeric; v_label text; v_names text[] := '{}';
  v_id uuid; v_seen text[] := '{}'; v_key text; v_tid uuid; v_rate numeric; v_base numeric; v_sale numeric;
begin
  p_name := trim(coalesce(p_name,'')); p_email := lower(trim(coalesce(p_email,'')));
  p_reference := trim(coalesce(p_reference,'')); p_receipt := trim(coalesce(p_receipt,'')); p_promo := trim(coalesce(p_promo,''));
  if char_length(p_name) < 1 or char_length(p_name) > 60 then raise exception 'Please type your name.'; end if;
  if p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(p_email) > 120 then raise exception 'Please type a valid email.'; end if;
  if char_length(p_reference) > 80 then raise exception 'Reference number is too long.'; end if;
  if p_receipt !~ '^r/[0-9a-z-]{20,60}\.(jpg|jpeg|png|webp|heic|heif|pdf)$' then raise exception 'Please upload your receipt.'; end if;
  if char_length(p_promo) > 40 then raise exception 'Promo code is too long.'; end if;
  if jsonb_typeof(p_cart) is distinct from 'array' or jsonb_array_length(p_cart) < 1 or jsonb_array_length(p_cart) > 40 then raise exception 'Your cart is empty.'; end if;
  v_cur := private.order_currency(p_method);
  if v_cur is null then raise exception 'Please choose how you paid.'; end if;
  select case when (s.data->'usdRate'->>'rate') ~ '^[0-9]+(\.[0-9]+)?$' and (s.data->'usdRate'->>'rate')::numeric > 1 then (s.data->'usdRate'->>'rate')::numeric else 58 end
    into v_rate from public.settings s where s.id = 'site';
  v_rate := coalesce(v_rate, 58);
  if (select count(*) from public.orders o where o.source = 'web' and o.email = p_email and o.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many orders from this email. Please wait a little or message us.';
  end if;

  for c in select * from jsonb_array_elements(p_cart) loop
    v_key := coalesce(c->>'t','') || '|' || coalesce(c->>'i','');
    if v_key = any(v_seen) then continue; end if;
    v_seen := v_seen || v_key;
    begin v_tid := (c->>'t')::uuid; exception when others then raise exception 'A template in your cart is no longer available.'; end;
    select * into t from public.templates x where x.id = v_tid and not x.hidden;
    if not found then raise exception 'A template in your cart is no longer available.'; end if;
    if coalesce(c->>'i','') = '' then
      if v_cur = 'USD' then
        -- a set dollar price wins; otherwise the peso price is converted (rounded up to the cent)
        v_base := case when t.price_usd > 0 then t.price_usd else ceil(t.price / v_rate * 100) / 100 end;
        v_sale := case when t.sale_usd > 0 then t.sale_usd when t.sale_price > 0 and t.sale_price < t.price then ceil(t.sale_price / v_rate * 100) / 100 end;
        v_price := case when v_sale > 0 and v_sale < v_base then v_sale else v_base end;
      else
        v_price := case when t.sale_price > 0 and t.sale_price < t.price then t.sale_price else t.price end;
      end if;
      v_label := t.name || case when t.sell_items and jsonb_array_length(t.items) > 0 then ' (whole set)' else '' end;
    else
      if not t.sell_items then raise exception 'This item is not sold separately.'; end if;
      it := null;
      select x into it from jsonb_array_elements(t.items) x where x->>'id' = c->>'i' limit 1;
      if it is null then raise exception 'An item in your cart is no longer available.'; end if;
      v_price := nullif(it->>'price','')::numeric;
      if v_cur = 'USD' then v_price := coalesce(nullif(nullif(it->>'usd','')::numeric, 0), ceil(v_price / v_rate * 100) / 100); end if;
      v_label := t.name || ': ' || coalesce(it->>'name','item');
    end if;
    if v_price is null or v_price <= 0 then
      raise exception '"%" has no % price yet. Please choose another payment method or message us.', v_label, case when v_cur = 'USD' then 'US dollar' else 'peso' end;
    end if;
    v_items := v_items || jsonb_build_object('t', t.id, 'i', coalesce(c->>'i',''), 'name', v_label, 'price', v_price);
    v_total := v_total + v_price;
    v_names := v_names || v_label;
  end loop;

  insert into public.orders (name, item, status, note, email, items, total, currency, method, reference, receipt, promo, source)
  values (p_name, left(array_to_string(v_names, ', '), 600), 'received', '', p_email, v_items, v_total, v_cur, p_method, p_reference, p_receipt, p_promo, 'web')
  returning id into v_id;
  return upper(left(replace(v_id::text,'-',''), 8));
end $$;
revoke all on function public.place_order(text,text,text,text,text,text,jsonb) from public;
grant execute on function public.place_order(text,text,text,text,text,text,jsonb) to anon, authenticated;

-- Full tutorial video for paid templates (buyers only): a link or paid-files:<path>, sent in the approved-order email.
alter table public.template_files add column if not exists video text not null default '' check (char_length(video) <= 1000);
-- Second private link (like the PDF version) sent next to the Canva link. Applied as migration "template_files_second_link".
alter table public.template_files
  add column if not exists set_link2 text not null default '' check (char_length(set_link2) <= 1000),
  add column if not exists item_links2 jsonb not null default '{}'::jsonb check (jsonb_typeof(item_links2) = 'object');

-- Tool use tracking (Vinyl Decal Calculator, Planner). Applied as migration "tool_uses".
-- Tool use (Vinyl Decal Calculator, Planner): one anonymous row each time a visitor opens a tool.
-- Holds a random browser id, phone/tablet/computer, seconds spent on the tool (only while the tab is in view)
-- and whether they actually typed or tapped something. Nobody reads the table directly: visitors write
-- through tool_ping(), the admin reads totals through tool_stats().
create table if not exists public.tool_uses (
  id uuid primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  tool text not null check (tool in ('vinyl-decal','planner')),
  visitor text not null default '' check (char_length(visitor) <= 40),
  device text not null default '' check (char_length(device) <= 20),
  seconds integer not null default 0 check (seconds between 0 and 21600),
  used boolean not null default false,
  is_owner boolean not null default false
);
create index if not exists tool_uses_created_idx on public.tool_uses (created_at);
alter table public.tool_uses enable row level security;
drop policy if exists "admin manages tool uses" on public.tool_uses;
create policy "admin manages tool uses" on public.tool_uses for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Called by the website every 20 s while a tool is open, and when the visitor leaves it.
-- Seconds can only grow, never past the real time since the row was made (+1 min), and only the
-- same browser can update its own row within 12 hours.
create or replace function public.tool_ping(p_id uuid, p_tool text, p_visitor text, p_device text, p_seconds integer, p_used boolean, p_owner boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $$
begin
  if p_id is null or p_tool not in ('vinyl-decal','planner') then return; end if;
  insert into public.tool_uses as t (id, tool, visitor, device, seconds, used, is_owner)
  values (p_id, p_tool, left(coalesce(p_visitor,''), 40), left(coalesce(p_device,''), 20),
          least(greatest(coalesce(p_seconds,0), 0), 60), coalesce(p_used,false), coalesce(p_owner,false))
  on conflict (id) do update
    set seconds = greatest(t.seconds, least(greatest(coalesce(p_seconds,0),0), 21600,
                    floor(extract(epoch from now() - t.created_at))::int + 60)),
        used = t.used or coalesce(p_used,false),
        updated_at = now()
    where t.visitor = left(coalesce(p_visitor,''), 40) and t.created_at > now() - interval '12 hours';
end $$;
revoke all on function public.tool_ping(uuid, text, text, text, integer, boolean, boolean) from public;
grant execute on function public.tool_ping(uuid, text, text, text, integer, boolean, boolean) to anon, authenticated;

-- Admin only: per tool, customers only (owner devices left out).
create or replace function public.tool_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare r jsonb;
begin
  if not (select private.is_admin()) then raise exception 'not allowed'; end if;
  with tu as (
    select * from public.tool_uses
    where not is_owner and visitor not in (select visitor from public.visits where is_owner)
  ),
  per as (
    select tool, p, jsonb_build_object(
      'opens', count(*),
      'people', count(distinct visitor),
      'used', count(*) filter (where used),
      'usedPeople', count(distinct visitor) filter (where used),
      'seconds', coalesce(sum(seconds),0),
      'avg', coalesce(round(avg(seconds) filter (where used)),0),
      'median', coalesce(percentile_cont(0.5) within group (order by seconds) filter (where used),0)::int,
      'longest', coalesce(max(seconds),0)
    ) as j
    from tu
    cross join lateral (values
      ('today', (created_at at time zone 'Asia/Manila')::date = (now() at time zone 'Asia/Manila')::date),
      ('week', created_at > now() - interval '7 days'),
      ('month', created_at > now() - interval '30 days'),
      ('all', true)) v(p, ok)
    where ok
    group by tool, p
  )
  select jsonb_object_agg(tool, x) into r from (
    select tl.tool, jsonb_build_object(
      'periods', coalesce((select jsonb_object_agg(p, j) from per where per.tool = tl.tool), '{}'::jsonb),
      'days', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'people', n, 'seconds', s) order by d), '[]'::jsonb) from (
         select g.d::date d,
                (select count(distinct visitor) from tu where tu.tool = tl.tool and (tu.created_at at time zone 'Asia/Manila')::date = g.d::date) n,
                (select coalesce(sum(seconds),0) from tu where tu.tool = tl.tool and (tu.created_at at time zone 'Asia/Manila')::date = g.d::date) s
         from generate_series((now() at time zone 'Asia/Manila')::date - 13, (now() at time zone 'Asia/Manila')::date, interval '1 day') g(d)) dd),
      'recent', (select coalesce(jsonb_agg(y order by y->>'at' desc), '[]'::jsonb) from (
         select jsonb_build_object('at', t.created_at, 'seconds', t.seconds, 'used', t.used,
                'device', coalesce(nullif(t.device,''), v.device, ''),
                'place', concat_ws(', ', nullif(v.city,''), nullif(v.region,''), case when v.country <> 'Philippines' then nullif(v.country,'') end)) y
         from tu t
         left join lateral (select city, region, country, device from public.visits vv
                            where vv.visitor = t.visitor and not vv.is_owner order by vv.created_at desc limit 1) v on true
         where t.tool = tl.tool
         order by t.created_at desc limit 25) s),
      'mine', (select count(*) from public.tool_uses m where m.tool = tl.tool
               and (m.is_owner or m.visitor in (select visitor from public.visits where is_owner)))
    ) x
    from (values ('vinyl-decal'), ('planner')) tl(tool)
  ) z;
  return r;
end $$;
revoke all on function public.tool_stats() from public;
grant execute on function public.tool_stats() to authenticated;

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

-- ============================================================
--  PRINTELLA COMMUNITY: permanent profiles, memberships, renewals
--  (added 2026-12-10). Safe to run again. Deletes nothing.
--
--  * circle_members is the member's PERMANENT PROFILE (id, name,
--    username, picture, created_at). Its code is only the key.
--  * circle_memberships: one row per paid period. Access needs a
--    row with status = 'active' and expires_at > now().
--  * circle_renewal_requests: expired members ask to come back;
--    the admin approves (new code, SAME profile) or rejects.
--  * Posts, replies and reactions belong to the community: they
--    are never deleted with a profile (ON DELETE SET NULL).
--  * Members can set a 6-digit PIN: username + PIN gets them back
--    in on a new phone (the PIN is stored hashed, in private).
--  The old columns circle_members.expires_at and .disabled are no
--  longer used (kept, not dropped, so nothing is deleted).
-- ============================================================

-- ---------- 1. Content belongs to the community ----------
alter table public.circle_posts drop constraint if exists circle_posts_member_id_fkey;
alter table public.circle_posts add constraint circle_posts_member_id_fkey
  foreign key (member_id) references public.circle_members(id) on delete set null;
alter table public.circle_comments drop constraint if exists circle_comments_member_id_fkey;
alter table public.circle_comments add constraint circle_comments_member_id_fkey
  foreign key (member_id) references public.circle_members(id) on delete set null;
alter table public.circle_reactions drop constraint if exists circle_reactions_member_id_fkey;
alter table public.circle_reactions add constraint circle_reactions_member_id_fkey
  foreign key (member_id) references public.circle_members(id) on delete set null;

-- ---------- 2. Memberships (separate from the profile) ----------
create table if not exists public.circle_memberships (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.circle_members(id) on delete restrict,
  status text not null default 'active' check (status in ('active','expired','pending')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists circle_memberships_profile_idx on public.circle_memberships (profile_id, expires_at desc);
create unique index if not exists circle_memberships_one_active on public.circle_memberships (profile_id) where status = 'active';

-- ---------- 3. Renewal requests ----------
create table if not exists public.circle_renewal_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.circle_members(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  via text not null default 'code' check (via in ('code','pin','device')),
  message text not null default '' check (char_length(message) <= 300),
  decided_at timestamptz,
  membership_id uuid references public.circle_memberships(id) on delete set null
);
create unique index if not exists circle_renewal_one_pending on public.circle_renewal_requests (profile_id) where status = 'pending';
create index if not exists circle_renewal_status_idx on public.circle_renewal_requests (status, created_at desc);

-- ---------- 4. PINs and old codes (private: never readable from the website) ----------
create table if not exists private.circle_pins (
  member_id uuid primary key references public.circle_members(id) on delete cascade,
  pin_hash text not null,
  failed integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists private.circle_old_codes (
  code text primary key,
  member_id uuid references public.circle_members(id) on delete cascade,
  retired_at timestamptz not null default now()
);
alter table private.circle_pins enable row level security;
alter table private.circle_old_codes enable row level security;
revoke all on private.circle_pins, private.circle_old_codes from public, anon, authenticated;

-- When a code is replaced, remember the old one: it stays invalid and is never handed out again.
create or replace function private.circle_retire_code()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.code is distinct from old.code then
    if exists (select 1 from private.circle_old_codes where code = new.code) then
      raise exception 'duplicate key: circle_members code was used before' using errcode = '23505';
    end if;
    insert into private.circle_old_codes (code, member_id) values (old.code, old.id)
    on conflict (code) do update set member_id = excluded.member_id, retired_at = now();
  end if;
  return new;
end $$;
drop trigger if exists circle_members_retire_code on public.circle_members;
create trigger circle_members_retire_code before update of code on public.circle_members
  for each row execute function private.circle_retire_code();

-- ---------- 5. Bring over existing members (once) ----------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'circle_members' and column_name = 'expires_at') then
    insert into public.circle_memberships (profile_id, status, starts_at, expires_at)
    select m.id, case when m.disabled or m.expires_at <= now() then 'expired' else 'active' end,
           least(m.created_at, m.expires_at - interval '1 second'), m.expires_at
    from public.circle_members m
    where not exists (select 1 from public.circle_memberships x where x.profile_id = m.id);
  end if;
end $$;

-- ---------- 6. Admin-only tables, live updates ----------
do $$
declare t text;
begin
  foreach t in array array['circle_memberships','circle_renewal_requests'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin manages %1$s" on public.%1$I', t);
    execute format('create policy "admin manages %1$s" on public.%1$I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- 7. Helpers ----------
-- Auto-kick: memberships past their end date become 'expired'. Only access changes:
-- the profile, posts, replies and templates are never touched.
create or replace function private.circle_expire_due(p_profile uuid default null)
returns void language sql security definer set search_path = '' as $$
  update public.circle_memberships set status = 'expired'
  where status = 'active' and expires_at <= now() and (p_profile is null or profile_id = p_profile);
$$;

create or replace function private.circle_active(p_profile uuid)
returns public.circle_memberships language sql stable security definer set search_path = '' as $$
  select * from public.circle_memberships
  where profile_id = p_profile and status = 'active' and expires_at > now()
  order by expires_at desc limit 1;
$$;

-- When their last membership ended (never later than now, e.g. when turned off early).
create or replace function private.circle_ended_at(p_profile uuid)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select least(max(expires_at), now()) from public.circle_memberships where profile_id = p_profile;
$$;

-- End of the day (Philippine time), p_months after p_from (or after now, if that is later).
create or replace function private.circle_months_from(p_from timestamptz, p_months integer)
returns timestamptz language sql stable set search_path = '' as $$
  select ((((greatest(p_from, now()) at time zone 'Asia/Manila') + make_interval(months => greatest(1, least(p_months, 24))))::date + 1)::timestamp
          - interval '1 second') at time zone 'Asia/Manila';
$$;

-- A fresh personal code like K7QD-2MXP-9HTA that nobody has, or had.
create or replace function private.circle_new_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; s text; i int;
begin
  loop
    b := extensions.gen_random_bytes(12); s := '';
    for i in 0..11 loop s := s || substr(a, (get_byte(b, i) % length(a)) + 1, 1); end loop;
    s := substr(s, 1, 4) || '-' || substr(s, 5, 4) || '-' || substr(s, 9, 4);
    exit when not exists (select 1 from public.circle_members where code = s)
          and not exists (select 1 from private.circle_old_codes where code = s);
  end loop;
  return s;
end $$;

-- Check a username + PIN. Returns the profile id, or null with the reason in p_reason.
-- Never raises, so the wrong-PIN counter is saved. 5 wrong PINs lock it for 15 minutes.
create or replace function private.circle_check_pin(p_username text, p_pin text, out p_member uuid, out p_reason text)
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; p private.circle_pins;
begin
  select * into m from public.circle_members where lower(username) = lower(btrim(coalesce(p_username, '')));
  if found then select * into p from private.circle_pins where member_id = m.id for update; end if;
  if not found or p.member_id is null then
    perform extensions.crypt('x', '$2a$08$abcdefghijklmnopqrstuu');  -- same time either way
    p_reason := 'bad_login'; return;
  end if;
  if p.locked_until is not null and p.locked_until > now() then p_reason := 'locked'; return; end if;
  if p.locked_until is not null then p.failed := 0; end if;
  if p.pin_hash = extensions.crypt(coalesce(p_pin, ''), p.pin_hash) then
    update private.circle_pins set failed = 0, locked_until = null where member_id = m.id;
    p_member := m.id; return;
  end if;
  update private.circle_pins set failed = p.failed + 1,
    locked_until = case when p.failed + 1 >= 5 then now() + interval '15 minutes' else null end
  where member_id = m.id;
  p_reason := case when p.failed + 1 >= 5 then 'locked' else 'bad_login' end;
end $$;

-- Starts a new membership period for an existing profile. With p_new_code, the profile gets
-- a new code (the old one stops working) and its device list is cleared.
create or replace function private.circle_start_membership(p_profile uuid, p_months integer, p_new_code boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare prev_end timestamptz; c text; ms public.circle_memberships; n int := 0;
begin
  perform 1 from public.circle_members where id = p_profile for update;
  if not found then raise exception 'circle:not_found'; end if;
  select max(expires_at) into prev_end from public.circle_memberships where profile_id = p_profile;
  update public.circle_memberships set status = 'expired' where profile_id = p_profile and status = 'active';
  if p_new_code then
    c := private.circle_new_code();
    update public.circle_members set code = c where id = p_profile;
    delete from public.circle_devices where member_id = p_profile;
  else
    select code into c from public.circle_members where id = p_profile;
  end if;
  insert into public.circle_memberships (profile_id, status, starts_at, expires_at)
  values (p_profile, 'active', now(), private.circle_months_from(now(), p_months)) returning * into ms;
  if prev_end is not null then
    select count(*) into n from public.circle_items where kind = 'template' and not hidden and created_at > prev_end;
  end if;
  return jsonb_build_object('code', c, 'expires_at', ms.expires_at, 'membership_id', ms.id,
                            'left_at', prev_end, 'new_templates', n);
end $$;

-- ---------- 8. Member check (used by every member function) ----------
drop function if exists private.circle_member(text, text);
create function private.circle_member(p_code text, p_device text)
returns public.circle_members
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; d text := btrim(coalesce(p_device, '')); c text := upper(btrim(coalesce(p_code, '')));
begin
  select * into m from public.circle_members where code = c;
  if not found then
    if c <> '' and exists (select 1 from private.circle_old_codes where code = c) then raise exception 'circle:old_code'; end if;
    raise exception 'circle:bad_code';
  end if;
  perform private.circle_expire_due(m.id);
  if (private.circle_active(m.id)).id is null then
    raise exception 'circle:expired:%', coalesce(private.circle_ended_at(m.id)::text, '');
  end if;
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

-- ---------- 9. Everything a member sees, in one call ----------
create or replace function public.circle_load(p_code text, p_device text)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; me text; cur public.circle_memberships; prev_end timestamptz; wb jsonb := null;
begin
  m := private.circle_member(p_code, p_device);
  me := m.id::text;
  update public.circle_members set last_seen = now() where id = m.id;
  cur := private.circle_active(m.id);
  select max(expires_at) into prev_end from public.circle_memberships
  where profile_id = m.id and id <> cur.id and starts_at < cur.starts_at;
  if prev_end is not null then
    wb := jsonb_build_object('membership_id', cur.id, 'left_at', prev_end,
      'new_templates', (select count(*) from public.circle_items where kind = 'template' and not hidden and created_at > prev_end));
  end if;
  return jsonb_build_object(
    'member', jsonb_build_object('name', m.name, 'username', m.username, 'expires_at', cur.expires_at, 'avatar', m.avatar,
      'has_pin', exists (select 1 from private.circle_pins where member_id = m.id), 'welcome_back', wb),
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
    -- Posts stay for everyone, whatever happened to the author's membership.
    'posts', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'created_at', p.created_at,
        'author', case when p.is_admin then 'Printella' when pm.id is null then 'Former member' else pm.username end,
        'former', not p.is_admin and (pm.id is null or (private.circle_active(pm.id)).id is null),
        'is_admin', p.is_admin, 'category', p.category, 'body', p.body, 'approved', p.approved,
        'mine', p.member_id = m.id) order by p.created_at desc)
      from (select * from public.circle_posts
            where not hidden and (approved or member_id = m.id)
            order by created_at desc limit 300) p
      left join public.circle_members pm on pm.id = p.member_id), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'created_at', c.created_at, 'post_id', c.post_id,
        'author', case when c.is_admin then 'Printella' when cm.id is null then 'Former member' else cm.username end,
        'former', not c.is_admin and (cm.id is null or (private.circle_active(cm.id)).id is null),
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

-- ---------- 10. Identity: PIN, login, renewal ----------
-- A member (logged in with their code) sets or changes their 6-digit PIN.
create or replace function public.circle_set_pin(p_code text, p_device text, p_pin text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members;
begin
  m := private.circle_member(p_code, p_device);
  if coalesce(p_pin, '') !~ '^[0-9]{6}$' then raise exception 'circle:bad_pin'; end if;
  insert into private.circle_pins (member_id, pin_hash) values (m.id, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
  on conflict (member_id) do update set pin_hash = excluded.pin_hash, failed = 0, locked_until = null, updated_at = now();
  return true;
end $$;

-- Username + PIN: gives back the member's current code (if their membership is active).
-- Errors are returned as {"error": ...} (not raised) so the wrong-PIN counter is kept.
create or replace function public.circle_login(p_username text, p_pin text, p_device text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r record; m public.circle_members; msg text;
begin
  select * into r from private.circle_check_pin(p_username, p_pin);
  if r.p_member is null then return jsonb_build_object('error', r.p_reason); end if;
  select * into m from public.circle_members where id = r.p_member;
  begin
    perform private.circle_member(m.code, p_device);
  exception when others then
    msg := sqlerrm;
    return jsonb_build_object('error', coalesce(substring(msg from 'circle:([a-z_]+)'), 'network'),
                              'until', substring(msg from 'circle:[a-z_]+:(.+)$'));
  end;
  return jsonb_build_object('code', m.code, 'username', m.username);
end $$;

-- Renewal: p_action 'status' (what is my membership doing?) or 'request' (ask the admin to renew).
-- Who you are: your (last) code, OR username + PIN, OR username + a device you used before.
create or replace function public.circle_renewal(p_action text, p_code text, p_username text, p_pin text, p_device text, p_message text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; r record; via text; c text := upper(btrim(coalesce(p_code, '')));
        d text := btrim(coalesce(p_device, '')); last public.circle_renewal_requests; active boolean;
begin
  if c <> '' then
    select * into m from public.circle_members where code = c;
    if not found then
      return jsonb_build_object('error', case when exists (select 1 from private.circle_old_codes where code = c) then 'old_code' else 'bad_code' end);
    end if;
    via := 'code';
  elsif coalesce(p_pin, '') <> '' then
    select * into r from private.circle_check_pin(p_username, p_pin);
    if r.p_member is null then return jsonb_build_object('error', r.p_reason); end if;
    select * into m from public.circle_members where id = r.p_member;
    via := 'pin';
  else
    select u.* into m from public.circle_members u
    where lower(u.username) = lower(btrim(coalesce(p_username, '')))
      and d ~ '^[A-Za-z0-9_-]{16,64}$'
      and exists (select 1 from public.circle_devices v where v.member_id = u.id and v.device = d);
    if not found then return jsonb_build_object('error', 'not_recognized'); end if;
    via := 'device';
  end if;

  perform private.circle_expire_due(m.id);
  active := (private.circle_active(m.id)).id is not null;

  if p_action = 'request' then
    if active then return jsonb_build_object('error', 'still_active'); end if;
    if not exists (select 1 from public.circle_renewal_requests where profile_id = m.id and status = 'pending') then
      if (select count(*) from public.circle_renewal_requests where profile_id = m.id and created_at > now() - interval '7 days') >= 3 then
        return jsonb_build_object('error', 'slow_down');
      end if;
      insert into public.circle_renewal_requests (profile_id, via, message)
      values (m.id, via, left(btrim(coalesce(p_message, '')), 300));
    end if;
  elsif p_action <> 'status' then
    return jsonb_build_object('error', 'not_found');
  end if;

  select * into last from public.circle_renewal_requests where profile_id = m.id order by created_at desc limit 1;
  return jsonb_build_object('username', m.username, 'avatar', m.avatar, 'active', active,
    'ended_at', case when active then null else private.circle_ended_at(m.id) end,
    'has_pin', exists (select 1 from private.circle_pins where member_id = m.id),
    'request', case when last.id is null then null
                    else jsonb_build_object('status', last.status, 'created_at', last.created_at, 'decided_at', last.decided_at) end);
end $$;

-- ---------- 11. Admin functions ----------
create or replace function public.circle_admin_add_member(p_name text, p_username text, p_note text, p_max_devices integer, p_expires_at timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare new_id uuid; c text;
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  c := private.circle_new_code();
  insert into public.circle_members (name, username, code, note, max_devices)
  values (btrim(p_name), lower(btrim(p_username)), c, coalesce(p_note, ''), greatest(1, least(coalesce(p_max_devices, 2), 10)))
  returning id into new_id;
  insert into public.circle_memberships (profile_id, status, starts_at, expires_at)
  values (new_id, case when p_expires_at > now() then 'active' else 'expired' end, least(now(), p_expires_at - interval '1 second'), p_expires_at);
  return jsonb_build_object('id', new_id, 'code', c);
end $$;

-- Renew from the members list. Still active: add months, same code.
-- Ended: a new membership on the SAME profile with a new code (old code stops working).
create or replace function public.circle_admin_renew(p_member uuid, p_months integer default 1)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare cur public.circle_memberships; res jsonb; c text;
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  perform private.circle_expire_due(p_member);
  cur := private.circle_active(p_member);
  if cur.id is not null then
    update public.circle_memberships set expires_at = private.circle_months_from(expires_at, p_months) where id = cur.id returning * into cur;
    select code into c from public.circle_members where id = p_member;
    res := jsonb_build_object('code', c, 'expires_at', cur.expires_at, 'membership_id', cur.id, 'new_code', false, 'new_templates', 0);
  else
    res := private.circle_start_membership(p_member, p_months, true) || jsonb_build_object('new_code', true);
  end if;
  update public.circle_renewal_requests set status = 'approved', decided_at = now(), membership_id = (res ->> 'membership_id')::uuid
  where profile_id = p_member and status = 'pending';
  return res;
end $$;

create or replace function public.circle_admin_approve_renewal(p_request uuid, p_months integer default 1)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare rq public.circle_renewal_requests;
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  select * into rq from public.circle_renewal_requests where id = p_request and status = 'pending' for update;
  if not found then raise exception 'circle:not_found'; end if;
  return public.circle_admin_renew(rq.profile_id, p_months);
end $$;

create or replace function public.circle_admin_reject_renewal(p_request uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  update public.circle_renewal_requests set status = 'rejected', decided_at = now() where id = p_request and status = 'pending';
  return found;
end $$;

-- Edit the end date, or turn access off / on. Only the membership changes, never the profile or posts.
create or replace function public.circle_admin_set_access(p_member uuid, p_expires_at timestamptz, p_on boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare ms public.circle_memberships; e timestamptz;
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  perform private.circle_expire_due(p_member);
  ms := private.circle_active(p_member);
  if ms.id is null then
    select * into ms from public.circle_memberships where profile_id = p_member order by expires_at desc limit 1;
  end if;
  e := coalesce(p_expires_at, ms.expires_at, now());
  if ms.id is null then
    insert into public.circle_memberships (profile_id, status, starts_at, expires_at)
    values (p_member, case when p_on and e > now() then 'active' else 'expired' end, least(now(), e - interval '1 second'), e)
    returning * into ms;
  else
    update public.circle_memberships set expires_at = e,
      status = case when p_on and e > now() then 'active' else 'expired' end
    where id = ms.id returning * into ms;
  end if;
  return jsonb_build_object('status', ms.status, 'expires_at', ms.expires_at);
end $$;

-- Delete a profile on purpose. Their posts, replies and reactions STAY (shown as "Former member").
create or replace function public.circle_admin_delete_profile(p_member uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  delete from public.circle_renewal_requests where profile_id = p_member;
  delete from public.circle_memberships where profile_id = p_member;
  delete from public.circle_members where id = p_member;
  return found;
end $$;

create or replace function public.circle_admin_reset_pin(p_member uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  delete from private.circle_pins where member_id = p_member;
  return found;
end $$;

-- Which members have set a PIN (the PIN itself never leaves the database).
-- Also runs the auto-kick, so the admin panel always shows up-to-date statuses.
drop function if exists public.circle_admin_pins();
create function public.circle_admin_pins()
returns uuid[] language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'circle:not_admin'; end if;
  perform private.circle_expire_due(null);
  return coalesce((select array_agg(member_id) from private.circle_pins), '{}');
end $$;

-- Auto-kick every 15 minutes (pg_cron). Access is also checked by date on every call,
-- so nobody gets in after their end date even between runs.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'circle-expire-memberships';
    perform cron.schedule('circle-expire-memberships', '*/15 * * * *', 'select private.circle_expire_due(null)');
  end if;
end $$;

-- ---------- 12. Who may call what ----------
do $$
declare f text;
begin
  foreach f in array array['circle_load(text,text)','circle_set_pin(text,text,text)','circle_login(text,text,text)',
                           'circle_renewal(text,text,text,text,text,text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
  foreach f in array array['circle_admin_add_member(text,text,text,integer,timestamptz)','circle_admin_renew(uuid,integer)',
                           'circle_admin_approve_renewal(uuid,integer)','circle_admin_reject_renewal(uuid)',
                           'circle_admin_set_access(uuid,timestamptz,boolean)','circle_admin_delete_profile(uuid)',
                           'circle_admin_reset_pin(uuid)','circle_admin_pins()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['circle_expire_due(uuid)','circle_active(uuid)','circle_ended_at(uuid)','circle_months_from(timestamptz,integer)',
                           'circle_new_code()','circle_check_pin(text,text)','circle_start_membership(uuid,integer,boolean)',
                           'circle_retire_code()'] loop
    execute format('revoke all on function private.%s from public, anon, authenticated', f);
  end loop;
end $$;

-- ============================================================
-- COMMUNITY POST PICTURES (added 2026-12-10)
-- ============================================================
-- Community: members can add one picture to a post.
-- Pictures live in their own table, so loading the Community stays light:
-- circle_load only says has_image, and the page asks for each picture with circle_post_image.
-- Safe to run again.

create table if not exists public.circle_post_images (
  post_id uuid primary key references public.circle_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  image text not null check (
    char_length(image) <= 450000
    and image ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$')
);
alter table public.circle_post_images enable row level security;
revoke all on public.circle_post_images from anon;
drop policy if exists "admin manages circle_post_images" on public.circle_post_images;
create policy "admin manages circle_post_images" on public.circle_post_images for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- A post may be just a picture: the text can now be empty.
alter table public.circle_posts drop constraint if exists circle_posts_body_check;
alter table public.circle_posts add constraint circle_posts_body_check check (char_length(body) <= 2000);

-- circle_post: same as before, plus an optional picture.
drop function if exists public.circle_post(text, text, text, text);
create or replace function public.circle_post(p_code text, p_device text, p_category text, p_body text, p_image text default '')
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; new_id uuid; b text := btrim(coalesce(p_body, '')); img text := btrim(coalesce(p_image, ''));
begin
  m := private.circle_member(p_code, p_device);
  if char_length(b) > 2000 or (char_length(b) < 1 and img = '') then raise exception 'circle:bad_text'; end if;
  if img <> '' and (char_length(img) > 450000 or img !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$')
    then raise exception 'circle:bad_image'; end if;
  if (select count(*) from public.circle_posts where member_id = m.id and not approved and not hidden) >= 5
    then raise exception 'circle:too_many_waiting'; end if;
  if (select count(*) from public.circle_posts where member_id = m.id and created_at > now() - interval '1 day') >= 10
    then raise exception 'circle:slow_down'; end if;
  insert into public.circle_posts (member_id, category, body, approved)
  values (m.id, left(btrim(coalesce(p_category, '')), 40), b, false)
  returning id into new_id;
  if img <> '' then insert into public.circle_post_images (post_id, image) values (new_id, img); end if;
  return new_id;
end $$;

-- A member gets one picture: only for posts they can see (approved and shown, or their own).
create or replace function public.circle_post_image(p_code text, p_device text, p_post uuid)
returns text language plpgsql stable security definer set search_path = '' as $$
declare m public.circle_members; img text;
begin
  m := private.circle_member(p_code, p_device);
  select i.image into img from public.circle_post_images i
  join public.circle_posts p on p.id = i.post_id
  where i.post_id = p_post and not p.hidden and (p.approved or p.member_id = m.id);
  return img;
end $$;

-- circle_load: same as before, plus has_image on each post.
create or replace function public.circle_load(p_code text, p_device text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.circle_members; me text; cur public.circle_memberships; prev_end timestamptz; wb jsonb := null;
begin
  m := private.circle_member(p_code, p_device);
  me := m.id::text;
  update public.circle_members set last_seen = now() where id = m.id;
  cur := private.circle_active(m.id);
  select max(expires_at) into prev_end from public.circle_memberships
  where profile_id = m.id and id <> cur.id and starts_at < cur.starts_at;
  if prev_end is not null then
    wb := jsonb_build_object('membership_id', cur.id, 'left_at', prev_end,
      'new_templates', (select count(*) from public.circle_items where kind = 'template' and not hidden and created_at > prev_end));
  end if;
  return jsonb_build_object(
    'member', jsonb_build_object('name', m.name, 'username', m.username, 'expires_at', cur.expires_at, 'avatar', m.avatar,
      'has_pin', exists (select 1 from private.circle_pins where member_id = m.id), 'welcome_back', wb),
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
        'author', case when p.is_admin then 'Printella' when pm.id is null then 'Former member' else pm.username end,
        'former', not p.is_admin and (pm.id is null or (private.circle_active(pm.id)).id is null),
        'is_admin', p.is_admin, 'category', p.category, 'body', p.body, 'approved', p.approved,
        'has_image', exists (select 1 from public.circle_post_images pi where pi.post_id = p.id),
        'mine', p.member_id = m.id) order by p.created_at desc)
      from (select * from public.circle_posts
            where not hidden and (approved or member_id = m.id)
            order by created_at desc limit 300) p
      left join public.circle_members pm on pm.id = p.member_id), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'created_at', c.created_at, 'post_id', c.post_id,
        'author', case when c.is_admin then 'Printella' when cm.id is null then 'Former member' else cm.username end,
        'former', not c.is_admin and (cm.id is null or (private.circle_active(cm.id)).id is null),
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

do $$
declare f text;
begin
  foreach f in array array['circle_load(text,text)','circle_post(text,text,text,text,text)','circle_post_image(text,text,uuid)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

-- ============================================================
-- COMMUNITY PINNED POSTS (added 2026-12-10)
-- ============================================================
-- Community: the admin can pin a post so it stays at the top. Safe to run again.
alter table public.circle_posts add column if not exists pinned boolean not null default false;

-- circle_load: pinned posts first, and each post says pinned.
create or replace function public.circle_load(p_code text, p_device text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.circle_members; me text; cur public.circle_memberships; prev_end timestamptz; wb jsonb := null;
begin
  m := private.circle_member(p_code, p_device);
  me := m.id::text;
  update public.circle_members set last_seen = now() where id = m.id;
  cur := private.circle_active(m.id);
  select max(expires_at) into prev_end from public.circle_memberships
  where profile_id = m.id and id <> cur.id and starts_at < cur.starts_at;
  if prev_end is not null then
    wb := jsonb_build_object('membership_id', cur.id, 'left_at', prev_end,
      'new_templates', (select count(*) from public.circle_items where kind = 'template' and not hidden and created_at > prev_end));
  end if;
  return jsonb_build_object(
    'member', jsonb_build_object('name', m.name, 'username', m.username, 'expires_at', cur.expires_at, 'avatar', m.avatar,
      'has_pin', exists (select 1 from private.circle_pins where member_id = m.id), 'welcome_back', wb),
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
        'author', case when p.is_admin then 'Printella' when pm.id is null then 'Former member' else pm.username end,
        'former', not p.is_admin and (pm.id is null or (private.circle_active(pm.id)).id is null),
        'is_admin', p.is_admin, 'category', p.category, 'body', p.body, 'approved', p.approved,
        'has_image', exists (select 1 from public.circle_post_images pi where pi.post_id = p.id),
        'pinned', p.pinned, 'mine', p.member_id = m.id) order by p.pinned desc, p.created_at desc)
      from (select * from public.circle_posts
            where not hidden and (approved or member_id = m.id)
            order by pinned desc, created_at desc limit 300) p
      left join public.circle_members pm on pm.id = p.member_id), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'created_at', c.created_at, 'post_id', c.post_id,
        'author', case when c.is_admin then 'Printella' when cm.id is null then 'Former member' else cm.username end,
        'former', not c.is_admin and (cm.id is null or (private.circle_active(cm.id)).id is null),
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

grant execute on function public.circle_load(text, text) to anon, authenticated;
-- Community: Cost Calculator (members only).
-- Each member keeps their own saved order costings ('order') and spending records ('expense').
-- Nobody reads the table directly: members go through circle_calc_list / _save / _delete,
-- which check the member code, device and active membership (private.circle_member).
-- Safe to run again.

create table if not exists public.circle_calc (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.circle_members(id) on delete cascade,
  kind text not null check (kind in ('order', 'expense')),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists circle_calc_member_idx on public.circle_calc (member_id, kind, created_at desc);
alter table public.circle_calc enable row level security;
revoke all on public.circle_calc from anon, authenticated;

-- Everything the member saved, newest first.
create or replace function public.circle_calc_list(p_code text, p_device text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members;
begin
  m := private.circle_member(p_code, p_device);
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'data', c.data,
      'created_at', c.created_at, 'updated_at', c.updated_at) order by c.created_at desc)
    from public.circle_calc c where c.member_id = m.id), '[]'::jsonb);
end $$;

-- Add (p_id null) or change one of the member's own records. Returns the saved record.
create or replace function public.circle_calc_save(p_code text, p_device text, p_kind text, p_id uuid, p_data jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; r public.circle_calc;
begin
  m := private.circle_member(p_code, p_device);
  if p_kind not in ('order', 'expense') then raise exception 'circle:bad_text'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 20000 then raise exception 'circle:too_big'; end if;
  if p_id is null then
    if (select count(*) from public.circle_calc where member_id = m.id and kind = p_kind) >= 3000 then
      raise exception 'circle:too_many';
    end if;
    insert into public.circle_calc (member_id, kind, data) values (m.id, p_kind, p_data) returning * into r;
  else
    update public.circle_calc set data = p_data, updated_at = now()
    where id = p_id and member_id = m.id and kind = p_kind returning * into r;
    if not found then raise exception 'circle:not_found'; end if;
  end if;
  return jsonb_build_object('id', r.id, 'kind', r.kind, 'data', r.data, 'created_at', r.created_at, 'updated_at', r.updated_at);
end $$;

create or replace function public.circle_calc_delete(p_code text, p_device text, p_id uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members;
begin
  m := private.circle_member(p_code, p_device);
  delete from public.circle_calc where id = p_id and member_id = m.id;
  return found;
end $$;

do $$
declare f text;
begin
  foreach f in array array['circle_calc_list(text,text)','circle_calc_save(text,text,text,uuid,jsonb)','circle_calc_delete(text,text,uuid)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

-- Community: Cost Calculator, "My stock" (inventory).
-- Lets members also save stock items (kind 'stock') in circle_calc, next to their orders and spending.
-- Only widens the allowed kinds; nothing else changes. Safe to run again.

alter table public.circle_calc drop constraint if exists circle_calc_kind_check;
alter table public.circle_calc add constraint circle_calc_kind_check check (kind in ('order', 'expense', 'stock'));

create or replace function public.circle_calc_save(p_code text, p_device text, p_kind text, p_id uuid, p_data jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare m public.circle_members; r public.circle_calc;
begin
  m := private.circle_member(p_code, p_device);
  if p_kind not in ('order', 'expense', 'stock') then raise exception 'circle:bad_text'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 20000 then raise exception 'circle:too_big'; end if;
  if p_id is null then
    if (select count(*) from public.circle_calc where member_id = m.id and kind = p_kind) >= 3000 then
      raise exception 'circle:too_many';
    end if;
    insert into public.circle_calc (member_id, kind, data) values (m.id, p_kind, p_data) returning * into r;
  else
    update public.circle_calc set data = p_data, updated_at = now()
    where id = p_id and member_id = m.id and kind = p_kind returning * into r;
    if not found then raise exception 'circle:not_found'; end if;
  end if;
  return jsonb_build_object('id', r.id, 'kind', r.kind, 'data', r.data, 'created_at', r.created_at, 'updated_at', r.updated_at);
end $$;

revoke all on function public.circle_calc_save(text,text,text,uuid,jsonb) from public;
grant execute on function public.circle_calc_save(text,text,text,uuid,jsonb) to anon, authenticated;

-- ===== 2026-12-11: Community template items can have more pictures =====
-- Community items can have more pictures (besides the main `image`).
alter table public.circle_items add column if not exists images jsonb not null default '[]'::jsonb;
alter table public.circle_items drop constraint if exists circle_items_images_check;
alter table public.circle_items add constraint circle_items_images_check
  check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 15);

-- Members' page gets the extra pictures too: add 'images' next to 'image' in circle_load.
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.circle_load(text,text)'::regprocedure);
  if position('''images'', i.images' in d) = 0 then
    n := replace(d, '''image'', i.image,', '''image'', i.image, ''images'', i.images,');
    if n = d then raise exception 'circle_load: item image field not found'; end if;
    execute n;
  end if;
end $$;

-- ===== Community activity: visits and template downloads (2026-12-11) =====
-- Community activity: who visited the Community and which templates they downloaded.
-- Members write through circle_track (checks the code and device). Only the admin can read.
create table if not exists public.circle_activity (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  member_id uuid references public.circle_members(id) on delete set null,
  username text not null default '' check (char_length(username) <= 30),
  action text not null check (action in ('visit', 'download')),
  item_id uuid,
  item_title text not null default '' check (char_length(item_title) <= 120),
  via text not null default '' check (via in ('', 'canva', 'drive', 'picture'))
);
create index if not exists circle_activity_created_idx on public.circle_activity (created_at desc);
create index if not exists circle_activity_member_idx on public.circle_activity (member_id, action, created_at desc);
alter table public.circle_activity enable row level security;
drop policy if exists "admin manages circle_activity" on public.circle_activity;
create policy "admin manages circle_activity" on public.circle_activity for all
  using ((select private.is_admin())) with check ((select private.is_admin()));
revoke all on public.circle_activity from anon;
grant select, delete on public.circle_activity to authenticated;

-- p_action: 'visit' (logged at most once every 30 minutes per member)
--           'download' with p_item (a Community template) and p_via ('canva' | 'drive' | 'picture');
--           the same template + button is logged at most once every 2 minutes.
create or replace function public.circle_track(p_code text, p_device text, p_action text, p_item uuid default null, p_via text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.circle_members; t text := ''; v text := coalesce(p_via, '');
begin
  m := private.circle_member(p_code, p_device);
  if p_action = 'visit' then
    if exists (select 1 from public.circle_activity where member_id = m.id and action = 'visit' and created_at > now() - interval '30 minutes') then
      return jsonb_build_object('ok', true, 'skipped', true);
    end if;
    insert into public.circle_activity (member_id, username, action) values (m.id, m.username, 'visit');
  elsif p_action = 'download' then
    if v not in ('canva', 'drive', 'picture') then raise exception 'circle:bad_input'; end if;
    select i.title into t from public.circle_items i where i.id = p_item and i.kind = 'template' and not i.hidden;
    if not found then raise exception 'circle:not_found'; end if;
    if exists (select 1 from public.circle_activity where member_id = m.id and action = 'download' and item_id = p_item and via = v and created_at > now() - interval '2 minutes') then
      return jsonb_build_object('ok', true, 'skipped', true);
    end if;
    insert into public.circle_activity (member_id, username, action, item_id, item_title, via) values (m.id, m.username, 'download', p_item, left(t, 120), v);
  else
    raise exception 'circle:bad_input';
  end if;
  -- Keep the log small: drop entries older than 1 year.
  delete from public.circle_activity where created_at < now() - interval '1 year';
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.circle_track(text, text, text, uuid, text) from public;
grant execute on function public.circle_track(text, text, text, uuid, text) to anon, authenticated;

-- ===== Community templates: PDF upload (2026-12-11) =====
-- Community templates: an uploaded PDF file (besides Canva / Google Drive links).
alter table public.circle_items add column if not exists pdf_link text not null default '';
alter table public.circle_items drop constraint if exists circle_items_pdf_link_check;
alter table public.circle_items add constraint circle_items_pdf_link_check check (char_length(pdf_link) <= 1000);

-- circle_load: also return pdf_link for each item (the rest of the function stays the same).
do $$
declare d text := pg_get_functiondef('public.circle_load(text,text)'::regprocedure);
begin
  if position('pdf_link' in d) = 0 then
    d := replace(d, '''drive_link'', i.drive_link,', '''drive_link'', i.drive_link, ''pdf_link'', i.pdf_link,');
    if position('pdf_link' in d) = 0 then raise exception 'circle_load: could not add pdf_link'; end if;
    execute d;
  end if;
end $$;

-- Activity log: a PDF download is its own kind of download.
alter table public.circle_activity drop constraint if exists circle_activity_via_check;
alter table public.circle_activity add constraint circle_activity_via_check check (via in ('', 'canva', 'drive', 'picture', 'pdf'));
do $$
declare d text := pg_get_functiondef('public.circle_track(text,text,text,uuid,text)'::regprocedure);
begin
  if position('''pdf''' in d) = 0 then
    d := replace(d, 'v not in (''canva'', ''drive'', ''picture'')', 'v not in (''canva'', ''drive'', ''picture'', ''pdf'')');
    if position('''pdf''' in d) = 0 then raise exception 'circle_track: could not add pdf'; end if;
    execute d;
  end if;
end $$;

-- ===== Community templates: guide & materials PDF (2026-12-11) =====
-- Community templates: an optional second PDF for the guide and materials list.
alter table public.circle_items add column if not exists guide_link text not null default '';
alter table public.circle_items drop constraint if exists circle_items_guide_link_check;
alter table public.circle_items add constraint circle_items_guide_link_check check (char_length(guide_link) <= 1000);

-- circle_load: also return guide_link (the rest of the function stays the same).
do $$
declare d text := pg_get_functiondef('public.circle_load(text,text)'::regprocedure);
begin
  if position('guide_link' in d) = 0 then
    d := replace(d, '''pdf_link'', i.pdf_link,', '''pdf_link'', i.pdf_link, ''guide_link'', i.guide_link,');
    if position('guide_link' in d) = 0 then raise exception 'circle_load: could not add guide_link'; end if;
    execute d;
  end if;
end $$;

-- Activity log: a guide download is logged with via 'guide'.
alter table public.circle_activity drop constraint if exists circle_activity_via_check;
alter table public.circle_activity add constraint circle_activity_via_check check (via in ('', 'canva', 'drive', 'picture', 'pdf', 'guide'));
do $$
declare d text := pg_get_functiondef('public.circle_track(text,text,text,uuid,text)'::regprocedure);
begin
  if position('''guide''' in d) = 0 then
    d := replace(d, 'v not in (''canva'', ''drive'', ''picture'', ''pdf'')', 'v not in (''canva'', ''drive'', ''picture'', ''pdf'', ''guide'')');
    if position('''guide''' in d) = 0 then raise exception 'circle_track: could not add guide'; end if;
    execute d;
  end if;
end $$;

-- ============================================================
--  PRODUCTS (physical products page, admin > 📦 Products)
--  kind 'product' = something customers can order,
--  kind 'made'    = a past or custom order made for a client (showcase).
--  Visitors read the shown rows only; only the admin can add/edit/delete.
--  Orders go through the existing Personalize form (custom_requests).
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'product' check (kind in ('product','made')),
  category text not null default '' check (char_length(category) <= 40),
  price text not null default '' check (char_length(price) <= 60),
  details text not null default '' check (char_length(details) <= 200),
  description text not null default '' check (char_length(description) <= 2000),
  made_for text not null default '' check (char_length(made_for) <= 120),
  image text not null default '' check (char_length(image) <= 1000),
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array' and jsonb_array_length(gallery) <= 15),
  orderable boolean not null default true,
  sold_out boolean not null default false,
  featured boolean not null default false,
  sort integer not null default 0,
  hidden boolean not null default false
);

alter table public.products enable row level security;

drop policy if exists "public reads shown products" on public.products;
create policy "public reads shown products" on public.products for select
  using (hidden = false or (select private.is_admin()));
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products') then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;

-- ===== ID Photo Maker (2026-12-28) =====
-- ID Photo Maker: paid access (price and on/off are in settings.data.idphoto).
-- Visitors pay by QR and send a receipt (idphoto_orders). The admin approves, which makes or renews a
-- personal code (idphoto_users) that works for 1 year on 2 devices. Records (jobs, paper stock) belong to the code.
-- Active Community members can use their own member code when settings.data.idphoto.circle is not false.
-- Nobody but the admin reads the tables; people go through the functions below. Safe to run again.

create table if not exists public.idphoto_users (
  id uuid primary key default gen_random_uuid(),
  name text not null default '' check (char_length(name) <= 60),
  email text not null default '' check (char_length(email) <= 120),
  code text not null unique check (code ~ '^IDP-[A-Z0-9]{4}-[A-Z0-9]{4}$'),
  active boolean not null default true,
  expires_at timestamptz not null,
  max_devices integer not null default 2 check (max_devices between 1 and 10),
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.idphoto_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.idphoto_users(id) on delete cascade,
  device text not null check (char_length(device) <= 64),
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (user_id, device)
);
create table if not exists public.idphoto_orders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  email text not null check (char_length(email) <= 120),
  method text not null check (char_length(method) <= 60),
  reference text not null default '' check (char_length(reference) <= 80),
  receipt text not null check (char_length(receipt) <= 100),
  price numeric not null check (price >= 0),
  status text not null default 'waiting' check (status in ('waiting','approved','rejected')),
  user_id uuid references public.idphoto_users(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index if not exists idphoto_orders_user_idx on public.idphoto_orders (user_id);
create table if not exists public.idphoto_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.idphoto_users(id) on delete cascade,
  member_id uuid references public.circle_members(id) on delete cascade,
  kind text not null check (kind in ('job','stock')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(user_id, member_id) = 1)
);
create index if not exists idphoto_records_user_idx on public.idphoto_records (user_id, created_at desc);
create index if not exists idphoto_records_member_idx on public.idphoto_records (member_id, created_at desc);

alter table public.idphoto_users enable row level security;
alter table public.idphoto_devices enable row level security;
alter table public.idphoto_orders enable row level security;
alter table public.idphoto_records enable row level security;
revoke all on public.idphoto_users, public.idphoto_devices, public.idphoto_orders, public.idphoto_records from anon;
revoke all on public.idphoto_records from authenticated;
grant select, update, delete on public.idphoto_users, public.idphoto_devices, public.idphoto_orders to authenticated;
drop policy if exists "admin manages idphoto users" on public.idphoto_users;
create policy "admin manages idphoto users" on public.idphoto_users for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admin manages idphoto devices" on public.idphoto_devices;
create policy "admin manages idphoto devices" on public.idphoto_devices for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admin manages idphoto orders" on public.idphoto_orders;
create policy "admin manages idphoto orders" on public.idphoto_orders for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Wrong codes and sent receipts per connection (hashed, kept 1 day).
create table if not exists private.idphoto_tries (who text not null, what text not null, at timestamptz not null default now());
create index if not exists idphoto_tries_idx on private.idphoto_tries (what, who, at);

create or replace function private.idphoto_set(k text) returns jsonb language sql stable security definer set search_path = '' as $$
  select s.data -> 'idphoto' -> k from public.settings s where s.id = 'site' $$;

create or replace function private.idphoto_new_code() returns text language plpgsql volatile security definer set search_path = '' as $$
declare c text;
begin
  loop c := replace(private.planner_new_code(), 'PLAN-', 'IDP-'); exit when not exists (select 1 from public.idphoto_users where code = c); end loop;
  return c;
end $$;

-- Whose code is this? Returns an error word instead of raising, so wrong tries are remembered.
create or replace function private.idphoto_auth(p_code text, p_device text, out uid uuid, out mid uuid, out err text)
language plpgsql volatile security definer set search_path = '' as $$
declare
  w text := private.planner_who(); d text := btrim(coalesce(p_device, ''));
  k text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); u public.idphoto_users; m public.circle_members;
begin
  if (select count(*) from private.idphoto_tries t where t.what = 'code' and t.who = w and t.at > now() - interval '15 minutes') >= 10
     or (select count(*) from private.idphoto_tries t where t.what = 'code' and t.at > now() - interval '10 minutes') >= 200 then err := 'too_many'; return; end if;
  if d !~ '^[A-Za-z0-9_-]{16,64}$' then err := 'bad_device'; return; end if;
  if k like 'IDP%' and length(k) = 11 then
    select * into u from public.idphoto_users where code = 'IDP-' || substr(k, 4, 4) || '-' || substr(k, 8, 4) for update;
    if found then
      if not u.active then err := 'off'; return; end if;
      if u.expires_at <= now() then err := 'expired'; uid := u.id; return; end if;
      update public.idphoto_devices set last_seen = now() where user_id = u.id and device = d;
      if not found then
        if (select count(*) from public.idphoto_devices where user_id = u.id) >= u.max_devices then err := 'device_limit'; return; end if;
        insert into public.idphoto_devices (user_id, device) values (u.id, d);
      end if;
      uid := u.id; return;
    end if;
  elsif length(k) = 12 and coalesce(private.idphoto_set('circle'), 'true'::jsonb) <> 'false'::jsonb then
    begin
      m := private.circle_member(substr(k, 1, 4) || '-' || substr(k, 5, 4) || '-' || substr(k, 9, 4), d); mid := m.id; return;
    exception when raise_exception then
      if sqlerrm like 'circle:expired%' then err := 'circle_expired'; return; end if;
      if sqlerrm like 'circle:device_limit%' then err := 'device_limit'; return; end if;
    end;
  end if;
  insert into private.idphoto_tries (who, what) values (w, 'code');
  delete from private.idphoto_tries where at < now() - interval '1 day';
  err := 'bad_code';
end $$;

create or replace function public.idphoto_open(p_code text, p_device text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare a record; nm text; ex timestamptz;
begin
  select * into a from private.idphoto_auth(p_code, p_device);
  if a.err is not null then return jsonb_build_object('error', a.err); end if;
  if a.uid is not null then update public.idphoto_users set last_used_at = now() where id = a.uid returning name, expires_at into nm, ex;
  else select m.name, (private.circle_active(m.id)).expires_at into nm, ex from public.circle_members m where m.id = a.mid; end if;
  return jsonb_build_object('name', nm, 'expires_at', ex, 'community', a.mid is not null, 'records', coalesce((
    select jsonb_agg(jsonb_build_object('id', r.id, 'kind', r.kind, 'data', r.data, 'created_at', r.created_at) order by r.created_at desc)
    from (select * from public.idphoto_records r where r.user_id = a.uid or r.member_id = a.mid order by r.created_at desc limit 5000) r), '[]'::jsonb));
end $$;

create or replace function public.idphoto_save(p_code text, p_device text, p_kind text, p_id uuid, p_data jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare a record; r public.idphoto_records;
begin
  select * into a from private.idphoto_auth(p_code, p_device);
  if a.err is not null then return jsonb_build_object('error', a.err); end if;
  if p_kind is null or p_kind not in ('job','stock') or jsonb_typeof(p_data) is distinct from 'object' or pg_column_size(p_data) > 4000 then return jsonb_build_object('error', 'bad_data'); end if;
  if p_id is null then
    if (select count(*) from public.idphoto_records x where x.kind = p_kind and (x.user_id = a.uid or x.member_id = a.mid)) >= (case p_kind when 'job' then 4800 else 150 end) then return jsonb_build_object('error', 'too_many_records'); end if;
    insert into public.idphoto_records (user_id, member_id, kind, data) values (a.uid, a.mid, p_kind, p_data) returning * into r;
  else
    update public.idphoto_records x set data = p_data, updated_at = now() where x.id = p_id and x.kind = p_kind and (x.user_id = a.uid or x.member_id = a.mid) returning * into r;
    if not found then return jsonb_build_object('error', 'not_found'); end if;
  end if;
  return jsonb_build_object('id', r.id, 'kind', r.kind, 'data', r.data, 'created_at', r.created_at);
end $$;

create or replace function public.idphoto_delete(p_code text, p_device text, p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare a record;
begin
  select * into a from private.idphoto_auth(p_code, p_device);
  if a.err is not null then return jsonb_build_object('error', a.err); end if;
  delete from public.idphoto_records x where x.id = p_id and (x.user_id = a.uid or x.member_id = a.mid);
  return jsonb_build_object('ok', true);
end $$;

-- A visitor paid and sends the receipt. The price comes from the settings, never from the browser.
-- p_code: their old code when they renew (may be empty).
create or replace function public.idphoto_request(p_name text, p_email text, p_method text, p_reference text, p_receipt text, p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare w text := private.planner_who(); n text := btrim(coalesce(p_name, '')); e text := lower(btrim(coalesce(p_email, ''))); pr numeric; u uuid; i uuid;
begin
  if coalesce(private.idphoto_set('show'), 'false'::jsonb) <> 'true'::jsonb and not private.is_admin() then return jsonb_build_object('error', 'closed'); end if;
  if char_length(n) < 1 or char_length(n) > 60 or n ~ '[[:cntrl:]]' then return jsonb_build_object('error', 'bad_name'); end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(e) > 120 then return jsonb_build_object('error', 'bad_email'); end if;
  if char_length(coalesce(p_reference, '')) > 80 then return jsonb_build_object('error', 'bad_reference'); end if;
  if coalesce(p_receipt, '') !~ '^r/[0-9a-z-]{20,60}\.(jpg|jpeg|png|webp|heic|heif|pdf)$' then return jsonb_build_object('error', 'bad_receipt'); end if;
  if private.order_currency(p_method) is distinct from 'PHP' then return jsonb_build_object('error', 'bad_method'); end if;
  if (select count(*) from public.idphoto_orders o where o.email = e and o.created_at > now() - interval '1 hour') >= 3
     or (select count(*) from private.idphoto_tries t where t.what = 'pay' and t.who = w and t.at > now() - interval '1 hour') >= 6 then return jsonb_build_object('error', 'too_many'); end if;
  pr := case when jsonb_typeof(private.idphoto_set('price')) = 'number' then (private.idphoto_set('price') #>> '{}')::numeric else 99 end;
  select x.id into u from public.idphoto_users x where x.code = upper(btrim(coalesce(p_code, '')));
  insert into public.idphoto_orders (name, email, method, reference, receipt, price, user_id) values (n, e, p_method, btrim(coalesce(p_reference, '')), p_receipt, pr, u) returning id into i;
  insert into private.idphoto_tries (who, what) values (w, 'pay');
  return jsonb_build_object('ok', true, 'order', upper(left(replace(i::text, '-', ''), 8)));
end $$;

-- ---- Admin ----
create or replace function public.idphoto_admin_approve(p_order uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.idphoto_orders; u public.idphoto_users;
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  select * into o from public.idphoto_orders where id = p_order for update;
  if not found then raise exception 'Payment not found.'; end if;
  if o.status = 'approved' then raise exception 'This payment is already approved.'; end if;
  -- same person (their old code, or the same email): add a year to the code they already have
  select * into u from public.idphoto_users x where x.id = o.user_id or (o.user_id is null and x.email <> '' and x.email = o.email) order by x.expires_at desc limit 1 for update;
  if found then
    update public.idphoto_users set expires_at = greatest(now(), expires_at) + interval '1 year', active = true, email = o.email where id = u.id returning * into u;
  else
    insert into public.idphoto_users (name, email, code, expires_at) values (o.name, o.email, private.idphoto_new_code(), now() + interval '1 year') returning * into u;
  end if;
  update public.idphoto_orders set status = 'approved', user_id = u.id, decided_at = now() where id = o.id;
  return to_jsonb(u);
end $$;

create or replace function public.idphoto_admin_add(p_name text, p_email text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u public.idphoto_users;
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  if char_length(btrim(coalesce(p_name, ''))) < 1 then raise exception 'Type a name first.'; end if;
  insert into public.idphoto_users (name, email, code, expires_at) values (left(btrim(p_name), 60), lower(left(btrim(coalesce(p_email, '')), 120)), private.idphoto_new_code(), now() + interval '1 year') returning * into u;
  return to_jsonb(u);
end $$;

-- p_do: 'renew' (+1 year), 'code' (new code, old one stops, devices reset), 'devices' (reset the devices)
create or replace function public.idphoto_admin_user(p_user uuid, p_do text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u public.idphoto_users;
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  if p_do = 'renew' then update public.idphoto_users set expires_at = greatest(now(), expires_at) + interval '1 year', active = true where id = p_user;
  elsif p_do = 'code' then update public.idphoto_users set code = private.idphoto_new_code() where id = p_user; delete from public.idphoto_devices where user_id = p_user;
  elsif p_do = 'devices' then delete from public.idphoto_devices where user_id = p_user;
  else raise exception 'unknown action'; end if;
  select * into u from public.idphoto_users where id = p_user;
  if not found then raise exception 'Person not found.'; end if;
  return to_jsonb(u);
end $$;

do $$ declare f text; begin
  foreach f in array array['idphoto_set(text)','idphoto_new_code()','idphoto_auth(text,text)'] loop execute format('revoke all on function private.%s from public, anon, authenticated', f); end loop;
  foreach f in array array['idphoto_open(text,text)','idphoto_save(text,text,text,uuid,jsonb)','idphoto_delete(text,text,uuid)','idphoto_request(text,text,text,text,text,text)'] loop
    execute format('revoke all on function public.%s from public', f); execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
  foreach f in array array['idphoto_admin_approve(uuid)','idphoto_admin_add(text,text)','idphoto_admin_user(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
  foreach f in array array['idphoto_users','idphoto_orders'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = f) then execute format('alter publication supabase_realtime add table public.%I', f); end if; end loop;
end $$;
