-- Product specifications are part of the admin-managed product record.
alter table public.products
  add column specifications jsonb not null default '{}'::jsonb;

-- Creating an offer also records its initial price, keeping the offer and its
-- history consistent in one transaction. The function is admin-only.
create or replace function public.admin_create_product_offer(
  p_product_id uuid,
  p_seller_id uuid,
  p_product_url text,
  p_price numeric,
  p_currency text,
  p_in_stock boolean,
  p_seller_sku text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_offer_id uuid;
  v_currency text;
  v_now timestamptz := clock_timestamp();
begin
  if (select auth.uid()) is null or not coalesce((select public.is_admin()), false) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_product_id is null or p_seller_id is null or p_price is null or p_price < 0 or p_in_stock is null then
    raise exception 'Product, seller, non-negative price, and availability are required' using errcode = '22023';
  end if;
  v_currency := upper(trim(coalesce(p_currency, '')));
  if v_currency !~ '^[A-Z]{3}$' or nullif(trim(coalesce(p_product_url, '')), '') is null then
    raise exception 'A valid currency and product URL are required' using errcode = '22023';
  end if;
  if not exists (select 1 from public.products where id = p_product_id)
    or not exists (select 1 from public.sellers where id = p_seller_id) then
    raise exception 'Product or seller was not found' using errcode = 'P0002';
  end if;

  insert into public.product_offers (product_id, seller_id, product_url, seller_sku, price, currency, in_stock)
  values (p_product_id, p_seller_id, trim(p_product_url), nullif(trim(p_seller_sku), ''), p_price, v_currency, p_in_stock)
  returning id into v_offer_id;

  insert into public.price_history (offer_id, price, currency, recorded_at)
  values (v_offer_id, p_price, v_currency, v_now);
  return v_offer_id;
end;
$$;

revoke all on function public.admin_create_product_offer(uuid, uuid, text, numeric, text, boolean, text) from public, anon;
grant execute on function public.admin_create_product_offer(uuid, uuid, text, numeric, text, boolean, text) to authenticated;
