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
