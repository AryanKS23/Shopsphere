-- ShopSphere initial schema. This migration defines only the nine agreed tables.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  brand text,
  description text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sellers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  website_url text,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  seller_id uuid not null references public.sellers (id) on delete cascade,
  seller_sku text,
  product_url text not null,
  price numeric(12, 2) not null check (price >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  in_stock boolean not null default true,
  is_active boolean not null default true,
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, seller_id, seller_sku)
);

create table public.price_history (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.product_offers (id) on delete cascade,
  price numeric(12, 2) not null check (price >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  target_price numeric(12, 2) not null check (target_price > 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  is_active boolean not null default true,
  triggered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  price_alert_id uuid references public.price_alerts (id) on delete set null,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Index each foreign key used by joins or ownership policies, plus common sort/filter paths.
create index products_category_id_idx on public.products (category_id);
create index products_active_name_idx on public.products (name) where is_active;
create index product_offers_product_id_idx on public.product_offers (product_id);
create index product_offers_seller_id_idx on public.product_offers (seller_id);
create index product_offers_active_price_idx on public.product_offers (product_id, price) where is_active and in_stock;
create index price_history_offer_recorded_idx on public.price_history (offer_id, recorded_at desc);
create index wishlists_user_id_idx on public.wishlists (user_id);
create index wishlists_product_id_idx on public.wishlists (product_id);
create index price_alerts_user_active_idx on public.price_alerts (user_id, created_at desc) where is_active;
CREATE INDEX price_alerts_user_id_idx
ON public.price_alerts (user_id);
create index price_alerts_product_id_idx on public.price_alerts (product_id);
create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create index notifications_price_alert_id_idx on public.notifications (price_alert_id);

-- Used by RLS policies. SECURITY DEFINER avoids recursive reads of profiles RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
-- Catalogue policies call this for anon requests too. With no authenticated uid,
-- the function can only return false; it never returns profile data.
grant execute on function public.is_admin() to anon, authenticated;

-- Public history visibility deliberately ignores offer activity/stock state. A
-- SECURITY DEFINER owner read is needed because product_offers has its own RLS.
create or replace function public.price_history_is_public(p_offer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.product_offers as offer
    join public.products as product on product.id = offer.product_id
    join public.sellers as seller on seller.id = offer.seller_id
    where offer.id = p_offer_id
      and product.is_active
      and seller.is_active
  );
$$;
revoke all on function public.price_history_is_public(uuid) from public;
grant execute on function public.price_history_is_public(uuid) to anon, authenticated;

-- Signup creates a regular profile from trusted Auth identity and untrusted display metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), '')
  );
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Always take updated_at from the database, including on inserts and updates.
-- This is SECURITY INVOKER (the default); it needs no elevated table access.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.set_updated_at() from public, anon;
grant execute on function public.set_updated_at() to authenticated, service_role;

create trigger profiles_set_updated_at
  before insert or update on public.profiles
  for each row execute function public.set_updated_at();
create trigger categories_set_updated_at
  before insert or update on public.categories
  for each row execute function public.set_updated_at();
create trigger products_set_updated_at
  before insert or update on public.products
  for each row execute function public.set_updated_at();
create trigger sellers_set_updated_at
  before insert or update on public.sellers
  for each row execute function public.set_updated_at();
create trigger product_offers_set_updated_at
  before insert or update on public.product_offers
  for each row execute function public.set_updated_at();
create trigger price_alerts_set_updated_at
  before insert or update on public.price_alerts
  for each row execute function public.set_updated_at();

-- RLS is enabled for every table before policies are added.
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.sellers enable row level security;
alter table public.product_offers enable row level security;
alter table public.price_history enable row level security;
alter table public.wishlists enable row level security;
alter table public.price_alerts enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));
-- Authenticated clients may update profile details, but cannot grant or remove roles.
revoke update on public.profiles from authenticated;
create policy "profiles_admin_insert" on public.profiles
  for insert to authenticated with check ((select public.is_admin()));
create policy "profiles_admin_delete" on public.profiles
  for delete to authenticated using ((select public.is_admin()));

create policy "categories_public_read_active" on public.categories
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "categories_admin_manage" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "products_public_read_active" on public.products
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "products_admin_manage" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "sellers_public_read_active" on public.sellers
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "sellers_admin_manage" on public.sellers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "offers_public_read_active" on public.product_offers
  for select to anon, authenticated using (
    is_active
    and in_stock
    and exists (
      select 1 from public.products as product
      where product.id = product_offers.product_id and product.is_active
    )
    and exists (
      select 1 from public.sellers as seller
      where seller.id = product_offers.seller_id and seller.is_active
    )
  );
create policy "offers_admin_manage" on public.product_offers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "price_history_public_read" on public.price_history
  for select to anon, authenticated
  using ((select public.price_history_is_public(offer_id)));
create policy "price_history_admin_manage" on public.price_history
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "wishlists_select_own_or_admin" on public.wishlists
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "wishlists_insert_own_or_admin" on public.wishlists
  for insert to authenticated with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "wishlists_update_own_or_admin" on public.wishlists
  for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "wishlists_delete_own_or_admin" on public.wishlists
  for delete to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "price_alerts_select_own_or_admin" on public.price_alerts
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "price_alerts_insert_own_or_admin" on public.price_alerts
  for insert to authenticated with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "price_alerts_update_own_or_admin" on public.price_alerts
  for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "price_alerts_delete_own_or_admin" on public.price_alerts
  for delete to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "notifications_select_own_or_admin" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "notifications_update_own_or_admin" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "notifications_admin_insert" on public.notifications
  for insert to authenticated with check ((select public.is_admin()));
create policy "notifications_admin_delete" on public.notifications
  for delete to authenticated using ((select public.is_admin()));

-- Remove schema default grants before explicitly granting the intended API
-- surface. RLS still applies to every authenticated write below.
revoke all on public.profiles, public.categories, public.products, public.sellers,
  public.product_offers, public.price_history, public.wishlists, public.price_alerts,
  public.notifications from public, anon, authenticated;

-- Authenticated clients need table privileges in addition to RLS policies.
grant select on public.profiles, public.categories, public.products, public.sellers,
  public.product_offers, public.price_history, public.wishlists, public.price_alerts,
  public.notifications to authenticated;
grant insert (id, full_name, avatar_url)
on public.profiles to authenticated;

grant delete on public.profiles to authenticated;
revoke update (role) on public.profiles from public, anon, authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant insert, update, delete on public.categories, public.products, public.sellers,
  public.product_offers, public.price_history to authenticated;
grant insert, update, delete on public.wishlists, public.price_alerts to authenticated;
grant insert, update, delete on public.notifications to authenticated;

-- Anonymous users can view only public catalogue and price data.
grant select on public.categories, public.products, public.sellers,
  public.product_offers, public.price_history to anon;

-- First-admin provisioning (Supabase SQL Editor as the project database owner):
-- After the intended user has signed up and confirmed their email, promote only
-- that Auth UUID. Ordinary clients lack both the RLS permission and column grant.
-- update public.profiles set role = 'admin' where id = '<verified auth.users UUID>'::uuid;
