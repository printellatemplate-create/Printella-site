-- ============================================================
--  PRODUCTS (physical products page, admin > 📦 Products)
--  kind 'product' = something customers can order,
--  kind 'made'    = a past or custom order made for a client (showcase).
--  Visitors read the shown rows only; only the admin can add/edit/delete.
--  Orders go through the existing Personalize form (custom_requests).
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'product' check (kind in ('product','made')),
  category text not null default '' check (char_length(category) <= 40),
  price text not null default '' check (char_length(price) <= 60),
  details text not null default '' check (char_length(details) <= 200),
  description text not null default '' check (char_length(description) <= 2000),
  made_for text not null default '' check (char_length(made_for) <= 120),
  image text not null default '' check (char_length(image) <= 1000),
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array' and jsonb_array_length(gallery) <= 15),
  orderable boolean not null default true,
  sold_out boolean not null default false,
  featured boolean not null default false,
  sort integer not null default 0,
  hidden boolean not null default false
);

alter table public.products enable row level security;

drop policy if exists "public reads shown products" on public.products;
create policy "public reads shown products" on public.products for select
  using (hidden = false or (select private.is_admin()));
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products') then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;
