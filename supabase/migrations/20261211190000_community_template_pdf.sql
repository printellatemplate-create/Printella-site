-- Community templates: an uploaded PDF file (besides Canva / Google Drive links).
alter table public.circle_items add column if not exists pdf_link text not null default '';
alter table public.circle_items drop constraint if exists circle_items_pdf_link_check;
alter table public.circle_items add constraint circle_items_pdf_link_check check (char_length(pdf_link) <= 1000);

-- circle_load: also return pdf_link for each item (the rest of the function stays the same).
do $$
declare d text := pg_get_functiondef('public.circle_load(text,text)'::regprocedure);
begin
  if position('pdf_link' in d) = 0 then
    d := replace(d, '''drive_link'', i.drive_link,', '''drive_link'', i.drive_link, ''pdf_link'', i.pdf_link,');
    if position('pdf_link' in d) = 0 then raise exception 'circle_load: could not add pdf_link'; end if;
    execute d;
  end if;
end $$;

-- Activity log: a PDF download is its own kind of download.
alter table public.circle_activity drop constraint if exists circle_activity_via_check;
alter table public.circle_activity add constraint circle_activity_via_check check (via in ('', 'canva', 'drive', 'picture', 'pdf'));
do $$
declare d text := pg_get_functiondef('public.circle_track(text,text,text,uuid,text)'::regprocedure);
begin
  if position('''pdf''' in d) = 0 then
    d := replace(d, 'v not in (''canva'', ''drive'', ''picture'')', 'v not in (''canva'', ''drive'', ''picture'', ''pdf'')');
    if position('''pdf''' in d) = 0 then raise exception 'circle_track: could not add pdf'; end if;
    execute d;
  end if;
end $$;
