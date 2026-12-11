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
