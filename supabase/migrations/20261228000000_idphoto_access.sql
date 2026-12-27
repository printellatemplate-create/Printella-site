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
