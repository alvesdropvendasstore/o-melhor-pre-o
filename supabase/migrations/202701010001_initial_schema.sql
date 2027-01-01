-- O Melhor Preço — initial relational schema
-- Apply with Supabase CLI or SQL Editor after reviewing the project settings.
create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'user');
create type public.publication_status as enum ('draft', 'published', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  unique(user_id, role)
);

create or replace function public.has_role(required_role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = required_role
  );
$$;

create table public.marketplaces (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  logo_url text,
  brand_color text,
  website_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  title text not null,
  code text,
  description text,
  discount_label text,
  min_purchase numeric(12,2),
  restrictions text,
  destination_url text,
  starts_at timestamptz,
  expires_at timestamptz,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_purchase is null or min_purchase >= 0),
  check (expires_at is null or starts_at is null or expires_at > starts_at)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  coupon_id uuid references public.coupons(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  image_url text,
  affiliate_url text not null,
  current_price numeric(12,2),
  previous_price numeric(12,2),
  discount_percent numeric(5,2),
  badge text,
  keywords text[] not null default '{}',
  status public.publication_status not null default 'draft',
  is_featured boolean not null default false,
  promotion_starts_at timestamptz,
  promotion_ends_at timestamptz,
  last_price_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (current_price is null or current_price >= 0),
  check (previous_price is null or previous_price >= 0),
  check (discount_percent is null or (discount_percent >= 0 and discount_percent <= 100))
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.product_coupons (
  product_id uuid not null references public.products(id) on delete cascade,
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(product_id, coupon_id)
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  desktop_image_url text,
  mobile_image_url text,
  button_text text,
  destination_url text,
  text_alignment text not null default 'left' check (text_alignment in ('left','center','right')),
  overlay_intensity integer not null default 45 check (overlay_intensity between 0 and 100),
  display_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, product_id)
);

create table public.affiliate_clicks (
  id bigint generated always as identity primary key,
  product_id uuid references public.products(id) on delete set null,
  marketplace_id uuid references public.marketplaces(id) on delete set null,
  source text,
  source_path text,
  clicked_at timestamptz not null default now()
);

create table public.coupon_interactions (
  id bigint generated always as identity primary key,
  coupon_id uuid references public.coupons(id) on delete set null,
  interaction_type text not null check (interaction_type in ('copy','use')),
  created_at timestamptz not null default now()
);

create table public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null,
  subtitle text,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  product_limit integer not null default 8 check (product_limit between 1 and 50),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_offers boolean not null default false,
  price_drop_alerts boolean not null default false,
  coupon_alerts boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references auth.users(id) on delete set null,
  import_type text not null check (import_type in ('single_url','bulk_url','csv')),
  status text not null default 'pending' check (status in ('pending','processing','completed','failed')),
  input_data jsonb not null default '{}'::jsonb,
  result_data jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create index products_public_listing_idx on public.products(status, is_featured, created_at desc);
create index products_category_idx on public.products(category_id);
create index products_marketplace_idx on public.products(marketplace_id);
create index products_promotion_idx on public.products(promotion_ends_at) where promotion_ends_at is not null;
create index coupons_active_expiry_idx on public.coupons(is_active, expires_at);
create index clicks_date_idx on public.affiliate_clicks(clicked_at desc);
create index clicks_product_idx on public.affiliate_clicks(product_id, clicked_at desc);
create index clicks_marketplace_idx on public.affiliate_clicks(marketplace_id, clicked_at desc);
create index banners_active_order_idx on public.banners(is_active, display_order);

-- Keep profile rows in sync with Supabase Auth.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  insert into public.user_roles(user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Enable RLS on all application tables.
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.marketplaces enable row level security;
alter table public.categories enable row level security;
alter table public.coupons enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_coupons enable row level security;
alter table public.banners enable row level security;
alter table public.favorites enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.coupon_interactions enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.site_settings enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.import_jobs enable row level security;

-- Public read access is restricted to active/published content.
create policy "Published products are readable" on public.products for select using (status = 'published' or public.has_role('admin'));
create policy "Published categories are readable" on public.categories for select using (is_active or public.has_role('admin'));
create policy "Active marketplaces are readable" on public.marketplaces for select using (is_active or public.has_role('admin'));
create policy "Active coupons are readable" on public.coupons for select using ((is_active and (expires_at is null or expires_at > now())) or public.has_role('admin'));
create policy "Active banners are readable" on public.banners for select using ((is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.has_role('admin'));
create policy "Product images follow product visibility" on public.product_images for select using (exists(select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.has_role('admin'))));
create policy "Product coupon links follow product visibility" on public.product_coupons for select using (exists(select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.has_role('admin'))));
create policy "Visible homepage sections are readable" on public.homepage_sections for select using (is_visible or public.has_role('admin'));
create policy "Site settings are public-readable" on public.site_settings for select using (true);

-- Users can read/update their own profile and manage only their own favorites/preferences.
create policy "Users read own profile" on public.profiles for select using (id = auth.uid() or public.has_role('admin'));
create policy "Users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Users read own roles" on public.user_roles for select using (user_id = auth.uid() or public.has_role('admin'));
create policy "Users manage own favorites" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users manage own notification preferences" on public.notification_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users create own import jobs" on public.import_jobs for insert with check (created_by = auth.uid());
create policy "Users read own import jobs" on public.import_jobs for select using (created_by = auth.uid() or public.has_role('admin'));

-- Admin-only mutations. Click and coupon interaction inserts are intentionally open for anonymous tracking.
do $$
declare t text;
begin
  foreach t in array array['products','categories','marketplaces','coupons','product_images','product_coupons','banners','homepage_sections','site_settings','user_roles','affiliate_clicks','coupon_interactions','import_jobs'] loop
    execute format('create policy %I on public.%I for all using (public.has_role(''admin'')) with check (public.has_role(''admin''))', 'Admins manage '||t, t);
  end loop;
end $$;

create policy "Anonymous and signed-in users can record affiliate clicks" on public.affiliate_clicks for insert with check (true);
create policy "Anonymous and signed-in users can record coupon interactions" on public.coupon_interactions for insert with check (true);

-- Seed only marketplace directory metadata; no affiliate destinations or claims are created.
insert into public.marketplaces(name, slug, website_url, brand_color, display_order)
values
 ('Mercado Livre','mercado-livre','https://www.mercadolivre.com.br','#FFE600',1),
 ('Shopee','shopee','https://shopee.com.br','#EE4D2D',2),
 ('Amazon','amazon','https://www.amazon.com.br','#FF9900',3),
 ('AliExpress','aliexpress','https://www.aliexpress.com','#E43225',4)
on conflict (slug) do nothing;
