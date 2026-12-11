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
