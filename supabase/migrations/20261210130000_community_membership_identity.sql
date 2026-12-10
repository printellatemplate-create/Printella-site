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
