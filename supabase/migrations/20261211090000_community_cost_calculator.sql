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
