-- Restrict customer mutations to the columns required by the ShopSphere UI.
-- Row ownership continues to be enforced by the existing RLS policies.
revoke all on public.wishlists from authenticated;
grant select, delete on public.wishlists to authenticated;
grant insert (user_id, product_id) on public.wishlists to authenticated;

revoke all on public.price_alerts from authenticated;
grant select, delete on public.price_alerts to authenticated;
grant insert (user_id, product_id, target_price, currency) on public.price_alerts to authenticated;
grant update (is_active) on public.price_alerts to authenticated;

-- Offer price changes must go through the atomic admin operation below so an
-- administrator cannot update a price without adding its history record.
revoke update on public.product_offers from authenticated;

-- Users may mark their own notifications read, but cannot rewrite notification
-- content or insert/delete notifications through the client Data API.
revoke insert, update, delete on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

create or replace function public.admin_update_product_offer_price(
  p_offer_id uuid,
  p_price numeric,
  p_currency text,
  p_in_stock boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_product_name text;
  v_currency text;
  v_lowest_price numeric(12, 2);
  v_triggered_count integer := 0;
  v_now timestamptz;
begin
  if (select auth.uid()) is null or not coalesce((select public.is_admin()), false) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_offer_id is null or p_price is null or p_price < 0 or p_in_stock is null then
    raise exception 'A valid offer, non-negative price, and availability are required' using errcode = '22023';
  end if;

  v_currency := upper(trim(coalesce(p_currency, '')));
  if v_currency !~ '^[A-Z]{3}$' then
    raise exception 'Currency must be a three-letter code' using errcode = '22023';
  end if;

  select offer.product_id
    into v_product_id
    from public.product_offers as offer
    where offer.id = p_offer_id
    for update;

  if v_product_id is null then
    raise exception 'Product offer was not found' using errcode = 'P0002';
  end if;

  -- Serialize price updates across offers for the same product so concurrent
  -- sellers cannot make the lowest-price alert check use a mixed snapshot.
  perform 1 from public.products as product where product.id = v_product_id for update;
  v_now := clock_timestamp();

  update public.product_offers as offer
    set price = p_price,
        currency = v_currency,
        in_stock = p_in_stock,
        checked_at = v_now
    where offer.id = p_offer_id;

  insert into public.price_history (offer_id, price, currency, recorded_at)
    values (p_offer_id, p_price, v_currency, v_now);

  select product.name
    into v_product_name
    from public.products as product
    where product.id = v_product_id;

  select min(offer.price)
    into v_lowest_price
    from public.product_offers as offer
    join public.products as product on product.id = offer.product_id
    join public.sellers as seller on seller.id = offer.seller_id
    where offer.product_id = v_product_id
      and offer.currency = v_currency
      and offer.is_active
      and offer.in_stock
      and product.is_active
      and seller.is_active;

  if v_lowest_price is not null then
    with due_alerts as (
      update public.price_alerts as alert
        set is_active = false,
            triggered_at = v_now
        where alert.product_id = v_product_id
          and alert.currency = v_currency
          and alert.is_active
          and alert.triggered_at is null
          and alert.target_price >= v_lowest_price
        returning alert.id, alert.user_id, alert.target_price
    ), created_notifications as (
      insert into public.notifications (user_id, price_alert_id, title, body, data)
      select due.user_id,
             due.id,
             format('Target price reached: %s', coalesce(v_product_name, 'Product')),
             format('The lowest available seller price is %s %s.', v_currency, v_lowest_price),
             jsonb_build_object(
               'event', 'price_alert_triggered',
               'product_id', v_product_id,
               'offer_id', p_offer_id,
               'target_price', due.target_price,
               'current_lowest_price', v_lowest_price,
               'currency', v_currency
             )
        from due_alerts as due
      returning id
    )
    select count(*)::integer into v_triggered_count from created_notifications;
  end if;

  return jsonb_build_object(
    'offer_id', p_offer_id,
    'product_id', v_product_id,
    'current_lowest_price', v_lowest_price,
    'currency', v_currency,
    'triggered_alerts', v_triggered_count
  );
end;
$$;

revoke all on function public.admin_update_product_offer_price(uuid, numeric, text, boolean) from public, anon;
grant execute on function public.admin_update_product_offer_price(uuid, numeric, text, boolean) to authenticated;
