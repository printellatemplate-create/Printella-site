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
