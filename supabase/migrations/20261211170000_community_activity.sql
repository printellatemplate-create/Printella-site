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
