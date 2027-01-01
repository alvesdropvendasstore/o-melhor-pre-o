-- O Melhor Preço — estrutura inicial do banco Supabase
-- Execute este arquivo uma única vez no SQL Editor do projeto.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplaces (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  logo_url text,
  website_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  current_price numeric(12,2),
  previous_price numeric(12,2),
  image_url text,
  badge text,
  is_featured boolean not null default false,
  affiliate_url text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_created_idx
  on public.products(status, created_at desc);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_marketplace_idx on public.products(marketplace_id);

create table if not exists public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  source text,
  source_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  title text not null,
  code text,
  description text,
  coupon_url text,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  image_url text,
  target_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.marketplaces enable row level security;
alter table public.products enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.coupons enable row level security;
alter table public.banners enable row level security;

-- Papéis: usuários podem consultar apenas o próprio papel; somente admins gerenciam papéis.
drop policy if exists "Users can read own role" on public.user_roles;
create policy "Users can read own role" on public.user_roles
for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Admins manage roles" on public.user_roles;
create policy "Admins manage roles" on public.user_roles
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Categorias e marketplaces ativos são públicos; admins têm controle total.
drop policy if exists "Public read active categories" on public.categories;
create policy "Public read active categories" on public.categories
for select to anon, authenticated
using (is_active or (select public.is_admin()));

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public read active marketplaces" on public.marketplaces;
create policy "Public read active marketplaces" on public.marketplaces
for select to anon, authenticated
using (is_active or (select public.is_admin()));

drop policy if exists "Admins manage marketplaces" on public.marketplaces;
create policy "Admins manage marketplaces" on public.marketplaces
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Visitantes veem somente produtos publicados; admins veem e gerenciam todos.
drop policy if exists "Public read published products" on public.products;
create policy "Public read published products" on public.products
for select to anon, authenticated
using (status = 'published' or (select public.is_admin()));

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Registro de cliques pode ser feito por visitantes; leitura fica restrita aos admins.
drop policy if exists "Anyone can record affiliate clicks" on public.affiliate_clicks;
create policy "Anyone can record affiliate clicks" on public.affiliate_clicks
for insert to anon, authenticated
with check (
  product_id is null or exists (
    select 1 from public.products p
    where p.id = product_id and p.status = 'published'
  )
);

drop policy if exists "Admins read affiliate clicks" on public.affiliate_clicks;
create policy "Admins read affiliate clicks" on public.affiliate_clicks
for select to authenticated
using ((select public.is_admin()));

drop policy if exists "Public read active coupons" on public.coupons;
create policy "Public read active coupons" on public.coupons
for select to anon, authenticated
using (is_active or (select public.is_admin()));

drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public read active banners" on public.banners;
create policy "Public read active banners" on public.banners
for select to anon, authenticated
using (is_active or (select public.is_admin()));

drop policy if exists "Admins manage banners" on public.banners;
create policy "Admins manage banners" on public.banners
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Dados iniciais de marketplaces.
insert into public.marketplaces (name)
values ('Mercado Livre'), ('Shopee'), ('Amazon'), ('AliExpress')
on conflict (name) do nothing;

-- Categorias iniciais.
insert into public.categories (name, slug, sort_order)
values
  ('Eletrônicos', 'eletronicos', 1),
  ('Informática', 'informatica', 2),
  ('Casa e cozinha', 'casa-e-cozinha', 3),
  ('Beleza', 'beleza', 4),
  ('Moda', 'moda', 5),
  ('Esportes', 'esportes', 6),
  ('Games', 'games', 7),
  ('Ferramentas', 'ferramentas', 8),
  ('Automotivo', 'automotivo', 9),
  ('Outros', 'outros', 10)
on conflict (slug) do nothing;
