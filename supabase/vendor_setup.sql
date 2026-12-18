-- ============================================================================
-- RailQuick App Database (project: iywgzqgxgqjruaiojhnd)
-- Vendor App + Real-Time Order Routing Migration (Idempotent / Safe to Re-run)
-- Run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Extend vendors table with fields needed by the Vendor App
alter table public.vendors
  add column if not exists category_key text,
  add column if not exists phone text,
  add column if not exists station_code text not null default 'ANVT',
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

-- Ensure vendor_users has a unique link per (vendor, user)
create unique index if not exists vendor_users_vendor_user_uidx
  on public.vendor_users (vendor_id, user_id);

create index if not exists vendor_users_user_idx
  on public.vendor_users (user_id);

-- 2. Create vendor_categories (note: categories.id is TEXT, not UUID)
create table if not exists public.vendor_categories (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  category_id text not null references public.categories(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (vendor_id, category_id)
);

create index if not exists vendor_categories_vendor_idx
  on public.vendor_categories (vendor_id);

create index if not exists vendor_categories_cat_idx
  on public.vendor_categories (category_id);

-- 3. Add category_ids[] + updated_at on orders for fast vendor routing
alter table public.orders
  add column if not exists category_ids text[] not null default '{}'::text[],
  add column if not exists updated_at timestamptz not null default now();

create index if not exists orders_category_ids_gin
  on public.orders using gin (category_ids);

create index if not exists orders_vendor_status_created_idx
  on public.orders (vendor_id, status, created_at desc);

create index if not exists orders_station_created_idx
  on public.orders (station_code, created_at desc);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);

-- Backfill category_ids on existing orders from items jsonb -> products.category_id
update public.orders o
set category_ids = coalesce(sub.cats, '{}'::text[])
from (
  select
    ord.id,
    array_agg(distinct coalesce(nullif(item->>'category_id', ''), p.category_id))
      filter (where coalesce(nullif(item->>'category_id', ''), p.category_id) is not null) as cats
  from public.orders ord
  cross join lateral jsonb_array_elements(coalesce(ord.items, '[]'::jsonb)) as item
  left join public.products p on p.id = (item->>'id')
  group by ord.id
) sub
where o.id = sub.id
  and (o.category_ids is null or cardinality(o.category_ids) = 0);

-- 4. Auto-populate orders.category_ids, orders.vendor_id, and orders.updated_at
create or replace function public.rq_orders_before_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cats text[];
  v_match_count int;
  v_single_vendor uuid;
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if new.category_ids is null or cardinality(new.category_ids) = 0 then
      select array_agg(distinct coalesce(nullif(item->>'category_id', ''), p.category_id))
        filter (where coalesce(nullif(item->>'category_id', ''), p.category_id) is not null)
      into v_cats
      from jsonb_array_elements(coalesce(new.items, '[]'::jsonb)) as item
      left join public.products p on p.id = (item->>'id');

      new.category_ids := coalesce(v_cats, '{}'::text[]);
    end if;

    -- Auto-assign vendor_id if exactly one active vendor handles the order's categories at this station
    if new.vendor_id is null and cardinality(new.category_ids) > 0 then
      select count(distinct vc.vendor_id), min(vc.vendor_id::text)::uuid
      into v_match_count, v_single_vendor
      from public.vendor_categories vc
      join public.vendors v on v.id = vc.vendor_id
      where vc.category_id = any(new.category_ids)
        and v.is_active = true
        and v.station_code = new.station_code;

      if v_match_count = 1 then
        new.vendor_id := v_single_vendor;
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_rq_orders_before_write on public.orders;
create trigger trg_rq_orders_before_write
  before insert or update on public.orders
  for each row execute function public.rq_orders_before_write();

-- 5. Helper functions for RLS (safe against recursion)
create or replace function public.my_vendor_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select vendor_id
  from public.vendor_users
  where user_id = auth.uid();
$$;

create or replace function public.my_vendor_category_ids()
returns setof text
language sql
stable
security definer
set search_path = public
as $$
  select distinct vc.category_id
  from public.vendor_categories vc
  join public.vendor_users vu on vu.vendor_id = vc.vendor_id
  where vu.user_id = auth.uid();
$$;

-- Safe RPC for Vendor App to update order status (cannot tamper with totals or items)
create or replace function public.vendor_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_allowed text[] := array['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
  v_updated public.orders;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if not (lower(p_new_status) = any(v_allowed)) then
    raise exception 'Invalid status: %', p_new_status;
  end if;

  update public.orders o
  set
    status = lower(p_new_status),
    vendor_id = coalesce(o.vendor_id, (select v from public.my_vendor_ids() as v limit 1)),
    updated_at = now()
  where o.id = p_order_id
    and (
      o.vendor_id in (select public.my_vendor_ids())
      or o.category_ids && array(select public.my_vendor_category_ids())
    )
  returning o.* into v_updated;

  if v_updated.id is null then
    raise exception 'Order not found or not assigned to your vendor account';
  end if;

  return v_updated;
end;
$$;

grant execute on function public.vendor_update_order_status(uuid, text) to authenticated;

-- 6. Row Level Security (RLS)
alter table public.vendors enable row level security;
alter table public.vendor_users enable row level security;
alter table public.vendor_categories enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Public read access for live store status & catalog
drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select
  using (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

-- Vendors can read their own profile, memberships, and assigned categories
drop policy if exists "Vendors read own vendor row" on public.vendors;
create policy "Vendors read own vendor row"
  on public.vendors for select
  to authenticated
  using (id in (select public.my_vendor_ids()));

drop policy if exists "Vendors read own membership" on public.vendor_users;
create policy "Vendors read own membership"
  on public.vendor_users for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Vendors read own categories" on public.vendor_categories;
create policy "Vendors read own categories"
  on public.vendor_categories for select
  to authenticated
  using (vendor_id in (select public.my_vendor_ids()));

-- Vendors can toggle stock for products in their assigned categories
drop policy if exists "Vendors update own category products" on public.products;
create policy "Vendors update own category products"
  on public.products for update
  to authenticated
  using (category_id in (select public.my_vendor_category_ids()))
  with check (category_id in (select public.my_vendor_category_ids()));

-- Customers read their own orders
drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
  on public.orders for select
  to authenticated
  using (user_id = auth.uid());

-- Vendors read orders assigned to them OR matching their categories
drop policy if exists "Vendors read assigned orders" on public.orders;
create policy "Vendors read assigned orders"
  on public.orders for select
  to authenticated
  using (
    vendor_id in (select public.my_vendor_ids())
    or category_ids && array(select public.my_vendor_category_ids())
  );

-- 7. Enable Realtime updates for live customer & vendor apps (safe if already added)
do $$
declare
  t text;
begin
  foreach t in array array['orders', 'store_settings', 'products', 'categories'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ============================================================================
-- 8. ADD A VENDOR (Run this AFTER creating the user in Auth -> Users -> Add user)
-- Valid category_id values in your customer app:
--   'water-drinks' | 'snacks' | 'medicines' | 'electronics' | 'hygiene-baby'
--   'cafe-hot-bites' | 'cafe-chai-coffee' | 'cafe-sandwiches' | 'cafe-desserts'
-- ============================================================================
/*
with new_vendor as (
  insert into public.vendors (name, category_key, phone, station_code, is_active)
  values ('Sharma Snacks', 'snacks', '9000000000', 'ANVT', true)
  returning id
),
link_user as (
  insert into public.vendor_users (vendor_id, user_id)
  select id, '<PASTE_AUTH_USER_UUID_HERE>'::uuid from new_vendor
  on conflict (vendor_id, user_id) do nothing
)
insert into public.vendor_categories (vendor_id, category_id)
select nv.id, cat.category_id
from new_vendor nv
cross join (values ('snacks')) as cat(category_id) -- add more: ('snacks'), ('water-drinks')
on conflict (vendor_id, category_id) do nothing;
*/
