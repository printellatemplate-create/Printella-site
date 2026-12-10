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
