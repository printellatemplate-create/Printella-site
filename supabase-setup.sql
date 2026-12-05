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
  category text default '',
  hidden boolean not null default false
);
-- Category for Printella Finds (Photo paper, Bond paper, ...). Added later, so add it to older databases too.
alter table public.finds add column if not exists category text default '';
alter table public.finds drop constraint if exists finds_category_len;
alter table public.finds add constraint finds_category_len check (char_length(category) <= 40);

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

-- ---------- Your admin email (CHANGE THIS) ----------
insert into public.admins (email) values ('YOUR-EMAIL@gmail.com')
on conflict (email) do nothing;
