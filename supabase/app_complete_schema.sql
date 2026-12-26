-- ============================================================================
-- RailQuick Complete Supabase SQL Schema (Lock-Safe & Zero-Deadlock Edition)
-- Safe to re-run anytime while live users & Realtime are active: skips DDL
-- locks on existing columns, RLS flags, policies, triggers & publication tables.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper to add a missing column ONLY when absent (prevents AccessExclusiveLock)
create or replace function public._rq_add_col_if_missing(
  p_table text,
  p_column text,
  p_col_ddl text
) returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = p_table
      and column_name = p_column
  ) then
    execute format('alter table public.%I add column %s', p_table, p_col_ddl);
  end if;
end;
$$;

-- Helper to enable RLS ONLY when disabled
create or replace function public._rq_enable_rls(p_table text)
returns void
language plpgsql
as $$
begin
  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = p_table
      and not c.relrowsecurity
  ) then
    execute format('alter table public.%I enable row level security', p_table);
  end if;
end;
$$;

-- Helper to create a policy ONLY when missing (prevents table locks on live DB)
create or replace function public._rq_ensure_policy(
  p_table text,
  p_policy_name text,
  p_create_sql text
) returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = p_table
      and policyname = p_policy_name
  ) then
    execute p_create_sql;
  end if;
end;
$$;

-- 1. User Profiles (Google OAuth + One-Time Onboarding + Unique Mobile Number)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  preferred_name text,
  avatar_url text,
  phone text,
  last_pnr text,
  last_train_no text,
  last_train_name text,
  last_coach text,
  last_seat text,
  last_location jsonb,
  onboarding_completed boolean not null default false,
  is_blocked boolean not null default false,
  allow_ordering boolean not null default true,
  vip_priority boolean not null default false,
  custom_delivery_fee integer,
  custom_min_order integer,
  call_status text not null default 'not_called' check (call_status in ('not_called', 'called_confirmed', 'no_answer', 'callback_requested', 'converted')),
  admin_notes text,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('profiles', 'preferred_name', 'preferred_name text');
select public._rq_add_col_if_missing('profiles', 'phone', 'phone text');
select public._rq_add_col_if_missing('profiles', 'last_pnr', 'last_pnr text');
select public._rq_add_col_if_missing('profiles', 'last_train_no', 'last_train_no text');
select public._rq_add_col_if_missing('profiles', 'last_train_name', 'last_train_name text');
select public._rq_add_col_if_missing('profiles', 'last_coach', 'last_coach text');
select public._rq_add_col_if_missing('profiles', 'last_seat', 'last_seat text');
select public._rq_add_col_if_missing('profiles', 'last_location', 'last_location jsonb');
select public._rq_add_col_if_missing('profiles', 'onboarding_completed', 'onboarding_completed boolean not null default false');
select public._rq_add_col_if_missing('profiles', 'is_blocked', 'is_blocked boolean not null default false');
select public._rq_add_col_if_missing('profiles', 'allow_ordering', 'allow_ordering boolean not null default true');
select public._rq_add_col_if_missing('profiles', 'vip_priority', 'vip_priority boolean not null default false');
select public._rq_add_col_if_missing('profiles', 'custom_delivery_fee', 'custom_delivery_fee integer');
select public._rq_add_col_if_missing('profiles', 'custom_min_order', 'custom_min_order integer');
select public._rq_add_col_if_missing('profiles', 'call_status', 'call_status text not null default ''not_called''');
select public._rq_add_col_if_missing('profiles', 'admin_notes', 'admin_notes text');
select public._rq_add_col_if_missing('profiles', 'last_seen_at', 'last_seen_at timestamptz not null default now()');

select public._rq_enable_rls('profiles');

select public._rq_ensure_policy(
  'profiles',
  'Users can view own profile',
  'create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id)'
);
select public._rq_ensure_policy(
  'profiles',
  'Users can insert own profile',
  'create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id)'
);
select public._rq_ensure_policy(
  'profiles',
  'Users can update own profile',
  'create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id)'
);

create or replace function public.normalize_indian_phone_digits(raw_phone text)
returns text
language plpgsql
immutable
as $$
declare
  d text;
begin
  d := regexp_replace(coalesce(raw_phone, ''), '\D', '', 'g');
  if length(d) = 12 and left(d, 2) = '91' then
    d := substr(d, 3);
  elsif length(d) = 11 and left(d, 1) = '0' then
    d := substr(d, 2);
  end if;
  if length(d) > 10 then
    d := right(d, 10);
  end if;
  if d ~ '^[6-9][0-9]{9}$' then
    return d;
  end if;
  return null;
end;
$$;

create or replace function public.check_phone_available(p_phone text, p_user_id uuid default auth.uid())
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  clean_digits text;
  owner_id uuid;
begin
  clean_digits := public.normalize_indian_phone_digits(p_phone);
  if clean_digits is null then
    return jsonb_build_object(
      'available', false,
      'reason', 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
    );
  end if;
  select id into owner_id
  from public.profiles
  where id <> coalesce(p_user_id, auth.uid())
    and public.normalize_indian_phone_digits(phone) = clean_digits
  limit 1;

  if owner_id is not null then
    return jsonb_build_object(
      'available', false,
      'reason', 'This mobile number is already linked to another RailQuick account. Please use a different mobile number.'
    );
  end if;
  return jsonb_build_object('available', true, 'digits', clean_digits);
end;
$$;

revoke all on function public.check_phone_available(text, uuid) from public;
grant execute on function public.check_phone_available(text, uuid) to authenticated;

create or replace function public.enforce_unique_profile_phone()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  clean_digits text;
  other_id uuid;
begin
  if new.phone is null or btrim(new.phone) = '' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.phone is not distinct from new.phone and old.onboarding_completed is not distinct from new.onboarding_completed then
    return new;
  end if;
  clean_digits := public.normalize_indian_phone_digits(new.phone);
  if clean_digits is null then
    return new;
  end if;
  select id into other_id
  from public.profiles
  where id <> new.id
    and public.normalize_indian_phone_digits(phone) = clean_digits
  limit 1;
  if other_id is not null then
    raise exception 'duplicate_phone: This mobile number is already linked to another RailQuick account.' using errcode = '23505';
  end if;
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'trg_enforce_unique_profile_phone'
      and tgrelid = 'public.profiles'::regclass
  ) then
    create trigger trg_enforce_unique_profile_phone
      before insert or update on public.profiles
      for each row execute procedure public.enforce_unique_profile_phone();
  end if;
end $$;

-- One-time safe cleanup: clear stale un-onboarded duplicate copies when a verified account owns that number
do $$
begin
  if exists (
    select 1
    from public.profiles p
    where p.onboarding_completed = false
      and public.normalize_indian_phone_digits(p.phone) is not null
      and exists (
        select 1 from public.profiles owner
        where owner.id <> p.id
          and owner.onboarding_completed = true
          and public.normalize_indian_phone_digits(owner.phone) = public.normalize_indian_phone_digits(p.phone)
      )
  ) then
    update public.profiles p
    set phone = null, updated_at = now()
    where p.id in (
      select p2.id
      from public.profiles p2
      where p2.onboarding_completed = false
        and public.normalize_indian_phone_digits(p2.phone) is not null
        and exists (
          select 1 from public.profiles owner
          where owner.id <> p2.id
            and owner.onboarding_completed = true
            and public.normalize_indian_phone_digits(owner.phone) = public.normalize_indian_phone_digits(p2.phone)
        )
      order by p2.id
    );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'idx_profiles_unique_phone_digits'
  ) then
    create unique index idx_profiles_unique_phone_digits
      on public.profiles ((public.normalize_indian_phone_digits(phone)))
      where public.normalize_indian_phone_digits(phone) is not null;
  end if;
exception when others then
  null;
end $$;

-- Preserve preferred_name & phone when Google OAuth logs in or refreshes token
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(public.profiles.preferred_name, excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    last_seen_at = now(),
    updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
  ) then
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute procedure public.handle_new_user();
  end if;
end $$;

-- 2. Live App Config (RailKit Key & Support Links)
create table if not exists public.app_config (
  key text primary key,
  value text not null,
  description text,
  updated_at timestamptz not null default now()
);

select public._rq_enable_rls('app_config');

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'app_config' and policyname = 'Public config readable'
  ) then
    create policy "Public config readable"
      on public.app_config for select
      using (key <> 'railkit_api_key');
  elsif exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'app_config' and policyname = 'Public config readable'
      and (qual is null or qual not like '%railkit_api_key%')
  ) then
    drop policy "Public config readable" on public.app_config;
    create policy "Public config readable"
      on public.app_config for select
      using (key <> 'railkit_api_key');
  end if;
end $$;

drop function if exists public.get_railkit_key();

create or replace function public.get_railkit_config()
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  v text;
begin
  if auth.uid() is null then
    return null;
  end if;
  select value into v from public.app_config where key = 'railkit_api_key' limit 1;
  return v;
end;
$$;

revoke all on function public.get_railkit_config() from public;
grant execute on function public.get_railkit_config() to authenticated;

insert into public.app_config (key, value, description) values
  ('railkit_api_key', 'REPLACE_WITH_RAILKIT_API_KEY', 'RailKit Enterprise API Key (server-side only)'),
  ('groq_api_key', 'REPLACE_WITH_KEY', 'Optional Groq Whisper API key for ultra-fast Hinglish Voice-to-Text (whisper-large-v3-turbo)'),
  ('gemini_api_key', 'REPLACE_WITH_KEY', 'Optional Google Gemini API key for multimodal Audio-to-Text fallback (gemini-2.5-flash)'),
  ('openai_api_key', 'REPLACE_WITH_KEY', 'Optional OpenAI Speech-to-Text API key (gpt-4o-mini-transcribe / whisper-1)'),
  ('instagram_url', 'https://www.instagram.com/railquick/', 'Official RailQuick Instagram URL'),
  ('support_email', 'support@railquick.in', 'RailQuick customer support email'),
  ('support_phone', '+91 8882779769', 'RailQuick customer support helpline')
on conflict (key) do nothing;

-- 3. Station Store Open/Close Status & Fee Rules (is_open = false -> Currently unavailable)
create table if not exists public.store_settings (
  station_code text primary key,
  station_name text not null,
  is_open boolean not null default true,
  closed_message text not null default 'Due to high demand',
  open_hours text not null default '06:00 AM - 11:30 PM',
  min_free_delivery integer not null default 149,
  delivery_fee integer not null default 20,
  discounted_delivery_fee integer not null default 5,
  handling_fee integer not null default 5,
  updated_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('store_settings', 'discounted_delivery_fee', 'discounted_delivery_fee integer not null default 5');
select public._rq_add_col_if_missing('store_settings', 'handling_fee', 'handling_fee integer not null default 5');

select public._rq_enable_rls('store_settings');

select public._rq_ensure_policy(
  'store_settings',
  'Anyone can read store settings',
  'create policy "Anyone can read store settings" on public.store_settings for select using (true)'
);

insert into public.store_settings (station_code, station_name, is_open, closed_message, open_hours, min_free_delivery, delivery_fee, discounted_delivery_fee, handling_fee) values
  ('ANVT', 'Anand Vihar Terminal', true, 'Due to high demand', '06:00 AM - 11:30 PM', 149, 20, 5, 5)
on conflict (station_code) do nothing;

update public.store_settings
set closed_message = 'Due to high demand',
    min_free_delivery = 149,
    delivery_fee = 20,
    discounted_delivery_fee = 5,
    handling_fee = 5
where station_code = 'ANVT'
  and (
    closed_message is null
    or btrim(closed_message) = ''
    or closed_message ilike '%temporarily paused%'
    or min_free_delivery is distinct from 149
    or delivery_fee is distinct from 20
    or discounted_delivery_fee is distinct from 5
    or handling_fee is distinct from 5
  );

-- 4. Product Categories
create table if not exists public.categories (
  id text primary key,
  name text not null,
  icon_name text not null,
  mode text not null default 'essentials',
  sort_order integer not null default 0,
  is_active boolean not null default true
);

select public._rq_add_col_if_missing('categories', 'mode', 'mode text not null default ''essentials''');
select public._rq_add_col_if_missing('categories', 'sort_order', 'sort_order integer not null default 0');
select public._rq_add_col_if_missing('categories', 'is_active', 'is_active boolean not null default true');

select public._rq_enable_rls('categories');

select public._rq_ensure_policy(
  'categories',
  'Anyone can read categories',
  'create policy "Anyone can read categories" on public.categories for select using (true)'
);

do $$
begin
  if exists (select 1 from public.categories where mode = 'cafe' or id like 'cafe-%') then
    delete from public.categories where mode = 'cafe' or id like 'cafe-%';
  end if;
end $$;

insert into public.categories (id, name, icon_name, mode, sort_order) values
  ('snacks', 'Snacks & Biscuits', 'Cookie', 'essentials', 1),
  ('water-drinks', 'Water & Drinks', 'Droplets', 'essentials', 2),
  ('medicines', 'OTC Medicines & ORS', 'Pill', 'essentials', 3),
  ('hygiene-baby', 'Hygiene & Napkins', 'Sparkles', 'essentials', 4),
  ('sweets-treats', 'Chocolates & Treats', 'Cookie', 'essentials', 5),
  ('electronics', 'Travel Tech', 'Headphones', 'essentials', 6),
  ('sleep-comfort', 'Sleep & Berth Care', 'Moon', 'essentials', 7)
on conflict (id) do update set
  name = excluded.name,
  icon_name = excluded.icon_name,
  mode = 'essentials',
  sort_order = excluded.sort_order
where public.categories.name is distinct from excluded.name
   or public.categories.icon_name is distinct from excluded.icon_name
   or public.categories.mode is distinct from 'essentials'
   or public.categories.sort_order is distinct from excluded.sort_order;

-- 5. Products Catalog (100% Authoritative Stock, Pricing, Add & Remove)
create table if not exists public.products (
  id text primary key default ('prod-' || substr(gen_random_uuid()::text, 1, 8)),
  category_id text not null references public.categories(id) on delete cascade,
  mode text not null default 'essentials' check (mode in ('essentials', 'cafe')),
  is_veg boolean not null default true,
  name text not null,
  brand text not null,
  unit text not null,
  price integer not null,
  mrp integer not null,
  discount_label text,
  rating numeric(2,1) not null default 4.8,
  rating_count integer not null default 1200,
  delivery_eta text not null default 'At ANVT halt',
  image_url text not null,
  description text,
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('products', 'mode', 'mode text not null default ''essentials''');
select public._rq_add_col_if_missing('products', 'is_veg', 'is_veg boolean not null default true');
select public._rq_add_col_if_missing('products', 'in_stock', 'in_stock boolean not null default true');
select public._rq_add_col_if_missing('products', 'is_featured', 'is_featured boolean not null default false');

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'id'
      and column_default like '%prod-%'
  ) then
    alter table public.products alter column id set default ('prod-' || substr(gen_random_uuid()::text, 1, 8));
  end if;
end $$;

do $$
begin
  if exists (select 1 from public.products where mode = 'cafe' or id like 'cafe-%') then
    delete from public.products where mode = 'cafe' or id like 'cafe-%';
  end if;
end $$;

select public._rq_enable_rls('products');

select public._rq_ensure_policy(
  'products',
  'Anyone can read products',
  'create policy "Anyone can read products" on public.products for select using (true)'
);

insert into public.products (id, category_id, name, brand, unit, price, mrp, discount_label, rating, rating_count, image_url, description, is_featured, sort_order) values
  ('bisleri-1l', 'water-drinks', 'Bisleri Packaged Mineral Water', 'Bisleri', '1 L', 18, 20, 'Travel Essential', 4.9, 18420, '/products/bisleri-1l.png', 'Sealed hygienic mineral water bottle chilled for your train journey.', true, 1),
  ('red-bull', 'water-drinks', 'Red Bull Energy Drink', 'Red Bull', '250 ml', 115, 125, null, 4.8, 5420, '/products/red-bull.png', 'Chilled energy drink can to stay alert on overnight routes.', true, 2),
  ('coca-cola-can', 'water-drinks', 'Diet Coke Sparkling Soft Drink Can', 'Coca-Cola', '300 ml', 38, 40, null, 4.8, 9130, '/products/coca-cola-can.png', 'Ice-cold sparkling soft drink can delivered straight to your coach.', true, 3),
  ('paper-boat-aamras', 'water-drinks', 'Paper Boat Aamras Mango Drink', 'Paper Boat', '250 ml', 30, 35, null, 4.7, 3280, '/products/paper-boat-aamras.png', 'Rich Alphonso mango drink in a travel-friendly spout pouch.', false, 4),
  ('lays-magic-masala', 'snacks', 'Lay''s India''s Magic Masala Chips', 'Lay''s', '48 g', 18, 20, 'Popular', 4.9, 14210, '/products/lays-magic-masala.png', 'Crispy spiced potato chips - India''s favourite train snack.', true, 5),
  ('kurkure-masala-munch', 'snacks', 'Kurkure Masala Munch', 'Kurkure', '75 g', 18, 20, 'Popular', 4.8, 11840, '/products/kurkure-masala-munch.png', 'Crunchy masala corn puffs sealed fresh for rail travel.', true, 6),
  ('haldiram-aloo-bhujia', 'snacks', 'Haldiram''s Aloo Bhujia', 'Haldiram''s', '150 g', 42, 50, 'Price Drop', 4.8, 6730, '/products/haldiram-aloo-bhujia.png', 'Classic crispy potato & gram flour namkeen.', false, 7),
  ('maggi-cuppa', 'snacks', 'Maggi Cuppa Masala Noodles', 'Maggi', '70 g', 45, 50, null, 4.7, 4890, '/products/maggi-cuppa.png', 'Instant masala cup noodles with foldable fork inside.', true, 8),
  ('dairy-milk', 'sweets-treats', 'Cadbury Dairy Milk Chocolate Bar', 'Cadbury', '50 g', 42, 50, 'Price Drop', 4.9, 8950, '/products/dairy-milk.png', 'Creamy milk chocolate bar.', false, 9),
  ('dolo-650', 'medicines', 'Dolo 650mg Tablets', 'Micro Labs', '15 tabs', 29, 34, 'Essential', 4.9, 13157, '/products/dolo-650.png', 'Paracetamol 650mg fever and headache relief strip.', true, 10),
  ('saridon', 'medicines', 'New Saridon Strip of 10 Tablets', 'Bayer', '10 tabs', 48, 55, null, 4.8, 4788, '/products/saridon.png', 'Fast headache & travel fatigue relief.', false, 11),
  ('strepsils-orange', 'medicines', 'Strepsils Orange Medicated Lozenges', 'Strepsils', '8 tabs', 26, 30, null, 4.8, 3353, '/products/strepsils-orange.png', 'Soothing throat lozenges for sore throat relief.', false, 12),
  ('disprin', 'medicines', 'Disprin Regular 325mg Tablets', 'Disprin', '10 tabs', 12, 14, null, 4.7, 3214, '/products/disprin.png', 'Fast-dissolving headache relief tablets.', false, 13),
  ('electral-ors', 'medicines', 'Electral ORS Hydration Powder', 'FDC', '21.8 g', 21, 24, null, 4.9, 6140, '/products/electral-ors.png', 'WHO-formula oral rehydration salts for dehydration & motion sickness.', true, 14),
  ('nasoclear', 'medicines', 'Nasoclear 0.65% Saline Nasal Spray', 'Nasoclear', '20 ml', 62, 72, 'Price Drop', 4.8, 1861, '/products/nasoclear.png', 'Gentle nasal mist spray for AC coach dryness & congestion.', false, 15),
  ('digene', 'medicines', 'Digene Antacid Mint Tablets', 'Abbott', '15 tabs', 25, 29, null, 4.8, 4120, '/products/digene.png', 'Quick relief from acidity, gas, and indigestion during travel.', false, 16),
  ('boat-usbc', 'electronics', 'boAt Type-C Fast Charging Cable', 'boAt', '1.5 m', 149, 299, '50% OFF', 4.7, 2940, '/products/boat-usbc.png', 'Braided durable USB-C cable compatible with train socket chargers.', true, 17),
  ('powerbank', 'electronics', '10000mAh Compact Fast Power Bank', 'Portronics', '1 unit', 699, 1299, 'Price Drop', 4.8, 1890, '/products/powerbank.png', 'Dual-port 22.5W fast charging backup battery pre-charged.', false, 18),
  ('earphones', 'electronics', 'boAt BassHeads 100 Wired Earphones', 'boAt', '1 unit', 279, 499, 'Price Drop', 4.6, 5120, '/products/earphones.png', 'In-ear wired earphones with mic for movies & calls on train.', false, 19),
  ('pampers-diapers', 'hygiene-baby', 'Pampers All Round Protection Pants (M)', 'Pampers', '11 pcs', 129, 159, 'Travel Pack', 4.9, 3420, '/products/pampers-diapers.png', 'Convenient baby diaper travel pack.', true, 20),
  ('dettol-sanitizer', 'hygiene-baby', 'Dettol Original Hand Sanitizer', 'Dettol', '50 ml', 24, 28, null, 4.8, 7210, '/products/dettol-sanitizer.png', 'Pocket instant hand sanitizer kills 99.9% germs.', true, 21),
  ('wet-wipes', 'hygiene-baby', 'Refreshing Germ-Shield Wet Wipes', 'Savlon', '10 wipes', 42, 50, null, 4.7, 2190, '/products/wet-wipes.png', 'Resealable travel wet wipes for hands and face.', false, 22),
  ('colgate-travel', 'sleep-comfort', 'Colgate Travel Dental Kit', 'Colgate', '1 kit', 59, 70, null, 4.8, 1950, '/products/colgate-travel.png', 'Foldable toothbrush + toothpaste combo for overnight trains.', false, 23),
  ('whisper-pads', 'hygiene-baby', 'Whisper Ultra Clean XL+ Pads', 'Whisper', '7 pads', 89, 105, null, 4.9, 4310, '/products/whisper-pads.png', 'Travel hygiene pack delivered discreetly to your berth.', false, 24),
  ('sprite-can', 'water-drinks', 'Sprite Refreshing Lemon-Lime Can', 'Sprite', '300 ml', 38, 40, null, 4.8, 6410, '/products/sprite-can.png', 'Crisp lemon-lime sparkling drink chilled for your journey.', true, 25),
  ('tropicana-orange', 'water-drinks', 'Tropicana Orange Delight Juice', 'Tropicana', '180 ml', 19, 20, 'Travel Pack', 4.7, 3890, '/products/tropicana-orange.png', 'Refreshing orange fruit beverage tetra pack with straw.', false, 26),
  ('amul-kool', 'water-drinks', 'Amul Kool Koko Chocolate Milk', 'Amul', '180 ml', 23, 25, 'Chilled', 4.9, 5120, '/products/amul-kool.png', 'Rich sterilized flavoured milk can ready to drink chilled.', true, 27),
  ('doritos', 'snacks', 'Doritos Sweet Chilli Tortilla Chips', 'Doritos', '44 g', 19, 20, 'Crunchy', 4.8, 4920, '/products/doritos.png', 'Bold sweet-chilli crunchy corn nachos pack.', false, 28),
  ('good-day', 'snacks', 'Britannia Good Day Cashew Cookies', 'Britannia', '75 g', 18, 20, 'Chai Partner', 4.8, 7450, '/products/good-day.png', 'Buttery baked cashew cookies ideal for morning chai on train.', false, 29),
  ('bourbon', 'snacks', 'Britannia Bourbon Chocolate Biscuits', 'Britannia', '150 g', 32, 40, 'Price Drop', 4.9, 6230, '/products/bourbon.png', 'Rich chocolate cream-filled biscuits dusted with sugar crystals.', false, 30),
  ('perk', 'sweets-treats', 'Cadbury Perk Chocolate Wafer Bar', 'Cadbury', '40 g', 18, 20, null, 4.7, 4180, '/products/perk.png', 'Light crispy wafer coated in smooth milk chocolate.', false, 31),
  ('vicks-vaporub', 'medicines', 'Vicks VapoRub Cold & Congestion Balm', 'Vicks', '25 ml', 79, 95, 'AC Coach Must', 4.9, 8340, '/products/vicks-vaporub.png', 'Soothing menthol relief for AC coach cold, cough & blocked nose.', true, 32),
  ('band-aid', 'medicines', 'Band-Aid Tru-Stay Washproof Strips', 'Band-Aid', '10 strips', 28, 35, 'First Aid', 4.8, 3560, '/products/band-aid.png', 'Flexible breathable adhesive bandages for minor cuts & blisters.', false, 33),
  ('amul-lassi', 'water-drinks', 'Amul Masti Spiced Buttermilk', 'Amul', '200 ml', 15, 18, 'City Special', 4.9, 9120, '/products/amul-lassi.png', 'Chilled North-Indian jeera spiced chaas tetra pack.', true, 34),
  ('soan-papdi', 'sweets-treats', 'Haldiram''s Classic Cardamom Soan Papdi', 'Haldiram''s', '250 g', 59, 75, 'City Special', 4.9, 11240, '/products/soan-papdi.png', 'Flaky cardamom-pistachio Indian sweet box — iconic Delhi gift pack.', true, 35),
  ('jaljeera', 'water-drinks', 'Paper Boat Classic Jaljeera', 'Paper Boat', '250 ml', 25, 30, 'City Special', 4.8, 4510, '/products/jaljeera.png', 'Tangy roasted-cumin & mint cooler for long train rides.', false, 36),
  ('thums-up-can', 'water-drinks', 'Thunder Cola Strong Fizz Can', 'Thunder', '300 ml', 38, 40, null, 4.8, 7420, '/products/thums-up-can.png', 'Bold chilled fizzy cola can delivered straight to your train berth.', true, 37),
  ('eno-fruit-salt', 'medicines', 'Fizz Relief Lemon Mint Fruit Salt', 'Fizz Relief', '6 x 5 g', 54, 60, 'Travel Must', 4.9, 5380, '/products/eno-fruit-salt.png', 'Fast effervescent acidity, gas and stomach discomfort relief sachets.', true, 38),
  ('odomos-spray', 'sleep-comfort', 'Safe Shield Herbal Repellent Mist', 'Safe Shield', '100 ml', 99, 119, 'Night Train', 4.8, 4210, '/products/odomos-spray.png', 'Citronella & aloe gentle mosquito protection mist for sleeper & AC coaches.', true, 39),
  ('neck-pillow', 'sleep-comfort', 'Ergonomic Memory-Foam Travel Neck Pillow', 'RailQuick Comfort', '1 unit', 349, 599, '42% OFF', 4.9, 3650, '/products/neck-pillow.png', 'Soft brushed charcoal contoured U-neck pillow with snap-lock clasp for berth sleep.', true, 40),
  ('paper-napkins', 'hygiene-baby', 'Soft Touch Paper Napkins Pack', 'Origami', '50 pulls', 39, 45, 'Travel Must', 4.8, 5120, '/products/paper-napkins.png', '2-ply soft hygienic paper napkins for meals and seat cleanup.', true, 41),
  ('paracetamol-500', 'medicines', 'Calpol 500mg Paracetamol Tablets', 'GSK', '15 tabs', 16, 18, 'OTC Care', 4.9, 9420, '/products/paracetamol-500.png', 'Gentle 500mg Paracetamol OTC strip for fever and body ache.', true, 42),
  ('bisleri-2pack', 'water-drinks', 'Bisleri Mineral Water (2 x 1L Family Pack)', 'Bisleri', '2 x 1 L', 36, 40, 'Save ₹4', 4.9, 6840, '/products/bisleri-1l.png', 'Twin 1-litre chilled Bisleri mineral water bottles for overnight train journeys.', true, 43),
  ('coca-cola-2pack', 'water-drinks', 'Coca-Cola Chilled 2-Can Coach Pack', 'Coca-Cola', '2 x 300 ml', 74, 80, 'Combo Saver', 4.8, 3910, '/products/coca-cola-can.png', 'Two ice-cold sparkling cans ready to share at your train berth.', false, 44),
  ('rail-crunch-combo', 'snacks', 'Midnight Crunch Snack Trio Pack', 'RailQuick Value', '3 packs', 55, 60, 'Journey Combo', 4.9, 5420, '/products/kurkure-masala-munch.png', 'Travellers bestseller combo of Kurkure, Lays Magic Masala & Aloo Bhujia.', true, 45),
  ('choco-treat-duo', 'sweets-treats', 'Dairy Milk + Perk Travel Treat Duo', 'Cadbury', '2 bars', 58, 70, '17% OFF', 4.9, 4310, '/products/dairy-milk.png', 'Sweet milk chocolate & crispy wafer duo packed chilled for night rides.', true, 46),
  ('tea-biscuit-pack', 'sweets-treats', 'Good Day & Bourbon Biscuit Duo', 'Britannia', '225 g', 49, 60, '18% OFF', 4.8, 3780, '/products/bourbon.png', 'Cashew cookies & rich chocolate cream biscuits for group rail journeys.', false, 47),
  ('fever-relief-kit', 'medicines', 'Train Fever & Hydration Relief Kit (Dolo + ORS)', 'OTC Care', 'Combo Kit', 48, 54, 'Essential Kit', 4.9, 3120, '/products/dolo-650.png', 'Quick-relief pair combining Dolo 650mg strip & Electral ORS sachet.', true, 48),
  ('hygiene-fresh-kit', 'hygiene-baby', 'Coach Hygiene Duo (Sanitizer + Wet Wipes)', 'Care Essentials', '2 items', 79, 93, '15% OFF', 4.8, 2890, '/products/wet-wipes.png', 'Refreshing alcohol wipes paired with portable hand sanitizer bottle.', true, 49),
  ('power-backup-combo', 'electronics', '10000mAh Power Bank + Type-C Cable Combo', 'Portronics x boAt', 'Combo', 799, 1598, '50% OFF', 4.9, 1460, '/products/powerbank.png', 'Ready-charged 22.5W backup bank bundled with braided Type-C fast cable.', true, 50),
  ('tws-earbuds', 'electronics', 'boAt Airdopes Wireless Earbuds (TWS)', 'boAt', '1 pair', 899, 1990, '55% OFF', 4.8, 4210, '/products/tws-earbuds.png', 'True wireless earbuds with 40H charging case for peaceful overnight train journeys.', true, 51),
  ('iphone-20w-charger', 'electronics', 'Apple-Fit 20W USB-C iPhone Charger + Lightning Cable', 'Belkin / MFI', 'Adapter + Cable', 499, 999, '50% OFF', 4.9, 3180, '/products/iphone-20w-charger.png', 'Fast 20W PD wall adapter bundled with braided USB-C to Lightning iPhone cable.', true, 52),
  ('dual-fast-charger', 'electronics', '30W Dual-Port Wall Charger + 3-in-1 Multi Cable', 'Portronics', 'Adapter + 3-in-1', 399, 799, '50% OFF', 4.8, 2740, '/products/dual-fast-charger.png', '2-pin Indian train socket wall charger (USB-C + USB-A) with Type-C, Lightning & Micro tips.', true, 53),
  ('luggage-lock', 'sleep-comfort', '3-Digit Combination Luggage Cable Lock', 'RailQuick Security', '1 unit', 199, 349, '43% OFF', 4.9, 3420, '/products/luggage-lock.png', 'Heavy-duty braided steel cable number lock for securing luggage chains under train berths.', true, 54),
  ('toilet-sanitizer', 'hygiene-baby', 'SeatGuard Toilet Seat & Surface Sanitizer', 'SeatGuard', '50 ml', 99, 120, 'Train Hygiene', 4.9, 4610, '/products/toilet-sanitizer.png', 'Fast-drying 99.9% germ protection spray for washroom seats & tray tables on trains.', true, 55),
  ('eye-mask-earplugs', 'sleep-comfort', 'Blackout 3D Sleep Eye Mask & Soft Earplugs', 'RailQuick Comfort', '1 set', 149, 249, '40% OFF', 4.9, 2940, '/products/eye-mask-earplugs.png', 'Contoured light-blocking sleep mask paired with noise-reducing earplugs for AC coaches.', true, 56),
  ('bedsheet-liner', 'sleep-comfort', 'Clean Berth Hygiene Sheet & Pillow Cover Kit', 'RailQuick Comfort', '2 pcs', 129, 199, '35% OFF', 4.8, 2150, '/products/bedsheet-liner.png', 'Sterile sealed single-use soft spunbond berth sheet & pillow cover for hygienic rail sleep.', false, 57),
  ('crispbreak-wafer', 'sweets-treats', 'CrispBreak 4-Finger Chocolate Wafer Bar', 'CrispBreak', '38.5 g', 35, 40, '12% OFF', 4.8, 5120, '/products/crispbreak-wafer.png', 'Crispy cocoa wafer fingers coated in silky milk chocolate — light train snack.', true, 58),
  ('bisleri-500', 'water-drinks', 'Bisleri Mineral Water Pocket Pack', 'Bisleri', '500 ml', 10, 10, null, 4.9, 9320, '/products/bisleri-1l.png', 'Compact sealed 500 ml chilled mineral water bottle for short coach trips.', false, 59),
  ('red-bull-2pack', 'water-drinks', 'Red Bull Energy Drink Twin Pack', 'Red Bull', '2 x 250 ml', 235, 250, 'Save ₹15', 4.9, 3410, '/products/red-bull.png', 'Chilled twin pack of Red Bull energy cans for overnight train journeys.', false, 60),
  ('sprite-2pack', 'water-drinks', 'Sprite Lime-Lemon Chilled Twin Cans', 'Sprite', '2 x 300 ml', 74, 80, '8% OFF', 4.8, 4180, '/products/sprite-can.png', 'Crisp sparkling lemon-lime refreshment served chilled at the ANVT platform.', false, 61),
  ('good-day-cashew', 'snacks', 'Britannia Good Day Cashew Family Pack', 'Britannia', '150 g', 38, 40, 'Travel Pack', 4.8, 6820, '/products/good-day.png', 'Larger crisp cashew cookie pack ideal for sharing across the berth.', false, 62),
  ('kurkure-family-pack', 'snacks', 'Kurkure Masala Munch Party Pack', 'Kurkure', '150 g', 38, 40, 'Best Value', 4.9, 7420, '/products/kurkure-masala-munch.png', 'Extra crunchy spicy masala munch share pack for group rail travel.', false, 63),
  ('dolo-twin-pack', 'medicines', 'Dolo 650 Fever & Pain Twin Strip', 'Micro Labs', '30 tabs', 58, 68, '15% OFF', 4.9, 5810, '/products/dolo-650.png', 'Double value pack of doctor-trusted fever & headache relief tablets.', false, 64),
  ('electral-twin', 'medicines', 'Electral WHO ORS Hydration Twin Pack', 'FDC Electral', '2 x 21.8 g', 42, 46, 'Save ₹4', 4.9, 4930, '/products/electral-ors.png', 'Twin WHO-formula electrolyte sachets to restore hydration quickly on trains.', false, 65),
  ('wet-wipes-30', 'hygiene-baby', 'FreshTouch Antibacterial Travel Wipes', 'FreshTouch', '30 wipes', 69, 85, '19% OFF', 4.8, 3740, '/products/wet-wipes.png', 'Gentle alcohol-free aloe cleansing wipes for hands, face & tray tables.', false, 66),
  ('dairy-milk-share', 'sweets-treats', 'Cadbury Dairy Milk Classic Share Bar', 'Cadbury', '110 g', 95, 105, '10% OFF', 4.9, 8910, '/products/dairy-milk.png', 'Rich classic milk chocolate family bar kept chilled before berth delivery.', false, 67),
  ('boat-typec-braided', 'electronics', 'boAt Deuce Braided Type-C Fast Cable', 'boAt', '1.5 m', 229, 499, '54% OFF', 4.8, 3120, '/products/boat-usbc.png', 'Extra-long 1.5m braided fast-charging USB-C cable that easily reaches upper berths.', false, 68),
  ('powerbank-20k', 'electronics', '20000mAh 22.5W Long-Journey Power Bank', 'Portronics', '20000 mAh', 1249, 1999, '38% OFF', 4.8, 2640, '/products/powerbank.png', 'High-capacity dual-port PD power bank capable of 4 full phone charges on 24hr trains.', false, 69),
  ('sleep-overnight-combo', 'sleep-comfort', 'Overnight AC Berth Comfort Combo', 'RailQuick Comfort', '1 kit', 349, 549, '36% OFF', 4.9, 3890, '/products/neck-pillow.png', 'Memory-foam neck pillow paired with blackout eye mask & soft earplugs for peaceful train sleep.', true, 70),
  ('thums-up-2pack', 'water-drinks', 'Thunder Strong Cola Chilled Twin Cans', 'Thunder', '2 x 300 ml', 74, 80, 'Save ₹6', 4.8, 3980, '/products/thums-up-can.png', 'Two bold chilled cola cans packed ice-cold for long rail routes.', false, 71),
  ('tropicana-2pack', 'water-drinks', 'Tropicana Orange Delight Twin Pack', 'Tropicana', '2 x 180 ml', 36, 40, '10% OFF', 4.8, 2910, '/products/tropicana-orange.png', 'Pair of chilled ready-to-sip orange fruit cartons with straws.', false, 72),
  ('bourbon-twin', 'snacks', 'Britannia Bourbon Crème Value Twin Pack', 'Britannia', '2 x 150 g', 60, 80, '25% OFF', 4.9, 4420, '/products/bourbon.png', 'Double pack of dark chocolate cream biscuits for overnight journeys.', false, 73),
  ('strepsils-24', 'medicines', 'Strepsils Honey & Orange Lozenges Box', 'Strepsils', '24 lozenges', 72, 85, '15% OFF', 4.8, 3190, '/products/strepsils-orange.png', 'Full travel pack of throat soothing lozenges for AC coach dryness.', false, 74),
  ('dettol-duo', 'hygiene-baby', 'Dettol Sanitizing Gel Value Twin Bottles', 'Dettol', '2 x 50 ml', 45, 56, '20% OFF', 4.9, 3860, '/products/dettol-sanitizer.png', 'Pocket dual hand sanitizer bottles for pre-meal hygiene in coaches.', false, 75),
  ('iphone-lightning-pro', 'electronics', 'Fast USB-C to Lightning Braided Cable', 'Belkin', '1.2 m', 299, 599, '50% OFF', 4.9, 2540, '/products/iphone-20w-charger.png', 'MFI-ready rapid charge & sync cable designed for iPhone coach sockets.', false, 76)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  price = excluded.price,
  mrp = excluded.mrp,
  discount_label = excluded.discount_label,
  description = excluded.description,
  image_url = excluded.image_url,
  updated_at = now()
where public.products.category_id is distinct from excluded.category_id
   or public.products.name is distinct from excluded.name
   or public.products.price is distinct from excluded.price
   or public.products.mrp is distinct from excluded.mrp
   or public.products.discount_label is distinct from excluded.discount_label
   or public.products.description is distinct from excluded.description
   or public.products.image_url is distinct from excluded.image_url;

update public.products
set category_id = 'sweets-treats'
where id in ('dairy-milk', 'perk', 'soan-papdi')
  and category_id <> 'sweets-treats';

-- 5B. Featured Brand Spotlight Shelf
create table if not exists public.featured_spotlights (
  id text primary key,
  product_id text not null references public.products(id) on delete cascade,
  brand_name text not null,
  badge text not null default 'Featured',
  headline text not null,
  theme_color text not null default 'amber' check (theme_color in ('amber', 'emerald', 'sky', 'rose', 'violet')),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

select public._rq_enable_rls('featured_spotlights');

select public._rq_ensure_policy(
  'featured_spotlights',
  'Anyone can read featured spotlights',
  'create policy "Anyone can read featured spotlights" on public.featured_spotlights for select using (true)'
);

insert into public.featured_spotlights (id, product_id, brand_name, badge, headline, theme_color, sort_order, is_active) values
  ('spot-kurkure', 'kurkure-masala-munch', 'KURKURE', 'Top Rated', 'Kurkure Masala Munch', 'amber', 1, true),
  ('spot-dolo', 'dolo-650', 'MICRO LABS', '24/7 Care', 'Dolo 650 Tablets', 'emerald', 2, true),
  ('spot-bisleri', 'bisleri-1l', 'BISLERI', 'Ice Cold', 'Bisleri Pure 1L', 'sky', 3, true),
  ('spot-origami', 'paper-napkins', 'ORIGAMI', '2-Ply Soft', 'Soft Tissue Napkins', 'rose', 4, true)
on conflict (id) do update set
  product_id = excluded.product_id,
  brand_name = excluded.brand_name,
  badge = excluded.badge,
  headline = excluded.headline,
  theme_color = excluded.theme_color,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  updated_at = now()
where public.featured_spotlights.product_id is distinct from excluded.product_id
   or public.featured_spotlights.brand_name is distinct from excluded.brand_name
   or public.featured_spotlights.badge is distinct from excluded.badge
   or public.featured_spotlights.headline is distinct from excluded.headline
   or public.featured_spotlights.theme_color is distinct from excluded.theme_color
   or public.featured_spotlights.sort_order is distinct from excluded.sort_order
   or public.featured_spotlights.is_active is distinct from excluded.is_active;

-- 6. PNR & Live Train Lookups
create table if not exists public.pnr_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_name text,
  user_email text,
  user_phone text,
  lookup_type text not null check (lookup_type in ('pnr', 'live_status')),
  pnr_number text,
  train_number text,
  train_name text,
  journey_date text,
  coach text,
  seat_number text,
  is_anvt_serviceable boolean not null default false,
  raw_summary jsonb,
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('pnr_checks', 'user_name', 'user_name text');
select public._rq_add_col_if_missing('pnr_checks', 'user_email', 'user_email text');
select public._rq_add_col_if_missing('pnr_checks', 'user_phone', 'user_phone text');

select public._rq_enable_rls('pnr_checks');

select public._rq_ensure_policy(
  'pnr_checks',
  'Users can insert own pnr checks',
  'create policy "Users can insert own pnr checks" on public.pnr_checks for insert with check (auth.uid() = user_id)'
);
select public._rq_ensure_policy(
  'pnr_checks',
  'Users can view own pnr checks',
  'create policy "Users can view own pnr checks" on public.pnr_checks for select using (auth.uid() = user_id)'
);

-- 7. Train Seat Orders (ANVT Halt Delivery + Mobile + Location + Splits)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  user_name text,
  user_phone text,
  customer_phone text,
  delivery_location jsonb,
  pnr_number text,
  journey_date text,
  train_number text not null,
  train_name text not null,
  coach text not null,
  seat_number text not null,
  station_code text not null default 'ANVT',
  station_name text not null default 'Anand Vihar Terminal',
  items jsonb not null,
  categorized_items jsonb,
  vendor_assignments jsonb,
  category_ids text[] not null default array[]::text[],
  item_total integer not null,
  gst_amount integer not null default 0,
  handling_fee integer not null default 5,
  delivery_fee integer not null default 20,
  runner_tip integer not null default 0,
  grand_total integer not null,
  payment_method text not null default 'UPI on Seat Delivery',
  status text not null default 'pending_vendor',
  vendor_confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('orders', 'journey_date', 'journey_date text');
select public._rq_add_col_if_missing('orders', 'categorized_items', 'categorized_items jsonb');
select public._rq_add_col_if_missing('orders', 'vendor_assignments', 'vendor_assignments jsonb');
select public._rq_add_col_if_missing('orders', 'gst_amount', 'gst_amount integer not null default 0');
select public._rq_add_col_if_missing('orders', 'handling_fee', 'handling_fee integer not null default 5');
select public._rq_add_col_if_missing('orders', 'vendor_confirmed_at', 'vendor_confirmed_at timestamptz');
select public._rq_add_col_if_missing('orders', 'user_phone', 'user_phone text');
select public._rq_add_col_if_missing('orders', 'customer_phone', 'customer_phone text');
select public._rq_add_col_if_missing('orders', 'delivery_location', 'delivery_location jsonb');
select public._rq_add_col_if_missing('orders', 'runner_tip', 'runner_tip integer not null default 0');
select public._rq_add_col_if_missing('orders', 'category_ids', 'category_ids text[] not null default array[]::text[]');

select public._rq_enable_rls('orders');

select public._rq_ensure_policy(
  'orders',
  'Users can view own orders',
  'create policy "Users can view own orders" on public.orders for select using (auth.uid() = user_id)'
);
select public._rq_ensure_policy(
  'orders',
  'Users can create own orders',
  'create policy "Users can create own orders" on public.orders for insert with check (auth.uid() = user_id)'
);
select public._rq_ensure_policy(
  'orders',
  'Users can update own orders',
  'create policy "Users can update own orders" on public.orders for update using (auth.uid() = user_id)'
);

-- 7B. ANVT Vendors & Order Splitting Table
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  station_code text not null default 'ANVT',
  name text not null,
  zone text,
  platform_info text,
  vendor_category text default 'basic_essentials',
  phone text,
  categories text[] not null default array[]::text[],
  is_online boolean not null default true,
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('vendors', 'zone', 'zone text');
select public._rq_add_col_if_missing('vendors', 'platform_info', 'platform_info text');
select public._rq_add_col_if_missing('vendors', 'vendor_category', 'vendor_category text default ''basic_essentials''');
select public._rq_add_col_if_missing('vendors', 'phone', 'phone text');
select public._rq_add_col_if_missing('vendors', 'categories', 'categories text[] default array[]::text[]');
select public._rq_add_col_if_missing('vendors', 'is_online', 'is_online boolean not null default true');
select public._rq_add_col_if_missing('vendors', 'is_active', 'is_active boolean not null default true');
select public._rq_add_col_if_missing('vendors', 'updated_at', 'updated_at timestamptz not null default now()');

select public._rq_enable_rls('vendors');

select public._rq_ensure_policy(
  'vendors',
  'Public read active vendors',
  'create policy "Public read active vendors" on public.vendors for select using (true)'
);

do $$
declare
  id_type text;
begin
  select data_type into id_type
  from information_schema.columns
  where table_schema = 'public' and table_name = 'vendors' and column_name = 'id';

  if id_type = 'uuid' then
    insert into public.vendors (id, station_code, name, zone, platform_info, categories) values
      ('00000000-0000-4000-8000-000000000101'::uuid, 'ANVT', 'ANVT Travel Essentials Mart', 'Platform 1 Concourse', 'Platform 1 · Shop 12', array['Snacks & Biscuits', 'Water & Drinks', 'Hygiene & Napkins', 'Chocolates & Treats', 'Sleep & Berth Comfort', 'Sleep & Berth Care']),
      ('00000000-0000-4000-8000-000000000102'::uuid, 'ANVT', 'ANVT Snacks & Beverages Corner', 'Platform 2 Stall', 'Platform 2 · Stall 05', array['Snacks & Biscuits', 'Water & Drinks', 'Chocolates & Treats']),
      ('00000000-0000-4000-8000-000000000103'::uuid, 'ANVT', 'ANVT Rail Medical & Travel Tech', 'Main Concourse Counter', 'Concourse · Shop 02', array['OTC Medicines & ORS', 'Travel Tech'])
    on conflict (id) do update set
      name = excluded.name,
      zone = coalesce(public.vendors.zone, excluded.zone),
      categories = excluded.categories,
      updated_at = now()
    where public.vendors.name is distinct from excluded.name
       or public.vendors.categories is distinct from excluded.categories;
  else
    insert into public.vendors (id, station_code, name, zone, platform_info, categories) values
      ('00000000-0000-4000-8000-000000000101', 'ANVT', 'ANVT Travel Essentials Mart', 'Platform 1 Concourse', 'Platform 1 · Shop 12', array['Snacks & Biscuits', 'Water & Drinks', 'Hygiene & Napkins', 'Chocolates & Treats', 'Sleep & Berth Comfort', 'Sleep & Berth Care']),
      ('00000000-0000-4000-8000-000000000102', 'ANVT', 'ANVT Snacks & Beverages Corner', 'Platform 2 Stall', 'Platform 2 · Stall 05', array['Snacks & Biscuits', 'Water & Drinks', 'Chocolates & Treats']),
      ('00000000-0000-4000-8000-000000000103', 'ANVT', 'ANVT Rail Medical & Travel Tech', 'Main Concourse Counter', 'Concourse · Shop 02', array['OTC Medicines & ORS', 'Travel Tech'])
    on conflict (id) do update set
      name = excluded.name,
      zone = coalesce(public.vendors.zone, excluded.zone),
      categories = excluded.categories,
      updated_at = now()
    where public.vendors.name is distinct from excluded.name
       or public.vendors.categories is distinct from excluded.categories;
  end if;
end $$;

create table if not exists public.vendor_order_splits (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  order_code text not null,
  vendor_id text not null,
  vendor_name text not null,
  inferred_categories text[] not null default array[]::text[],
  items jsonb not null,
  subtotal integer not null,
  status text not null default 'pending_vendor',
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

select public._rq_enable_rls('vendor_order_splits');

select public._rq_ensure_policy(
  'vendor_order_splits',
  'Anyone can view own split via order',
  'create policy "Anyone can view own split via order" on public.vendor_order_splits for select using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()))'
);
select public._rq_ensure_policy(
  'vendor_order_splits',
  'Users can insert own split via order',
  'create policy "Users can insert own split via order" on public.vendor_order_splits for insert with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()))'
);

-- 8. Coming Soon Train / Station Requests
create table if not exists public.train_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_name text,
  user_email text,
  user_phone text,
  train_number text,
  train_name text,
  station_code text,
  station_name text,
  pnr_number text,
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('train_requests', 'user_name', 'user_name text');
select public._rq_add_col_if_missing('train_requests', 'user_phone', 'user_phone text');

select public._rq_enable_rls('train_requests');

select public._rq_ensure_policy(
  'train_requests',
  'Users can submit train requests',
  'create policy "Users can submit train requests" on public.train_requests for insert with check (true)'
);
select public._rq_ensure_policy(
  'train_requests',
  'Users can read own train requests',
  'create policy "Users can read own train requests" on public.train_requests for select using (auth.uid() = user_id)'
);

-- 9. Contact RailQuick Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  topic text not null,
  pnr_number text,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

select public._rq_enable_rls('contact_messages');

select public._rq_ensure_policy(
  'contact_messages',
  'Users can submit contact messages',
  'create policy "Users can submit contact messages" on public.contact_messages for insert with check (true)'
);
select public._rq_ensure_policy(
  'contact_messages',
  'Users can read own contact messages',
  'create policy "Users can read own contact messages" on public.contact_messages for select using (auth.uid() = user_id)'
);

-- 10. Search Product Suggestions
create table if not exists public.product_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_name text,
  user_email text,
  user_phone text,
  mode text not null default 'essentials' check (mode in ('essentials', 'cafe')),
  suggestion_text text not null,
  train_number text,
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('product_suggestions', 'user_name', 'user_name text');
select public._rq_add_col_if_missing('product_suggestions', 'user_phone', 'user_phone text');

select public._rq_enable_rls('product_suggestions');

select public._rq_ensure_policy(
  'product_suggestions',
  'Anyone can insert product suggestions',
  'create policy "Anyone can insert product suggestions" on public.product_suggestions for insert with check (true)'
);
select public._rq_ensure_policy(
  'product_suggestions',
  'Users can read own suggestions',
  'create policy "Users can read own suggestions" on public.product_suggestions for select using (auth.uid() = user_id)'
);

-- 11. Real-Time Customer Behavior Analytics
create table if not exists public.user_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_name text,
  user_email text,
  user_phone text,
  event_type text not null,
  event_label text,
  search_query text,
  product_name text,
  category_name text,
  metadata jsonb not null default '{}'::jsonb,
  station_code text default 'ANVT',
  train_number text,
  pnr_number text,
  location_lat double precision,
  location_lng double precision,
  location_label text,
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('user_activity_logs', 'search_query', 'search_query text');
select public._rq_add_col_if_missing('user_activity_logs', 'product_name', 'product_name text');
select public._rq_add_col_if_missing('user_activity_logs', 'category_name', 'category_name text');

create index if not exists idx_activity_created_at on public.user_activity_logs (created_at desc);
create index if not exists idx_activity_event_type on public.user_activity_logs (event_type);
create index if not exists idx_activity_user_id on public.user_activity_logs (user_id);

select public._rq_enable_rls('user_activity_logs');

select public._rq_ensure_policy(
  'user_activity_logs',
  'Users can insert own activity logs',
  'create policy "Users can insert own activity logs" on public.user_activity_logs for insert with check (auth.uid() = user_id)'
);
select public._rq_ensure_policy(
  'user_activity_logs',
  'Users can view own activity logs',
  'create policy "Users can view own activity logs" on public.user_activity_logs for select using (auth.uid() = user_id)'
);

-- 12. Live Per-Customer Cart Sessions
create table if not exists public.cart_sessions (
  id uuid primary key default gen_random_uuid(),
  session_key text unique not null,
  user_id uuid references auth.users(id) on delete cascade,
  user_name text,
  user_email text,
  user_phone text,
  train_number text,
  pnr_number text,
  item_names text,
  items jsonb not null default '[]'::jsonb,
  item_count integer not null default 0,
  item_total integer not null default 0,
  status text not null default 'active' check (status in ('active', 'checked_out', 'cleared')),
  location_label text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

select public._rq_add_col_if_missing('cart_sessions', 'item_names', 'item_names text');

create index if not exists idx_cart_sessions_updated on public.cart_sessions (updated_at desc);
create index if not exists idx_cart_sessions_status on public.cart_sessions (status);

select public._rq_enable_rls('cart_sessions');

select public._rq_ensure_policy(
  'cart_sessions',
  'Users can manage own cart sessions',
  'create policy "Users can manage own cart sessions" on public.cart_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id)'
);

-- 12B. Admin In-App & Outside-App Broadcast Popups / Notifications
create table if not exists public.app_popups (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  cta_label text,
  cta_target text,
  target_user_id uuid references auth.users(id) on delete cascade,
  target_phone text,
  send_inside boolean not null default true,
  send_outside boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

select public._rq_enable_rls('app_popups');

select public._rq_ensure_policy(
  'app_popups',
  'Users can view active app popups',
  'create policy "Users can view active app popups" on public.app_popups for select using (is_active = true and (target_user_id is null or auth.uid() = target_user_id))'
);

-- 13. Enable Supabase Realtime ONLY for tables not yet published (no lock on active tables)
do $$
declare
  t text;
  pub_tables text[] := array[
    'app_popups', 'profiles', 'store_settings', 'app_config',
    'categories', 'products', 'featured_spotlights', 'orders',
    'vendor_order_splits', 'user_activity_logs', 'cart_sessions'
  ];
begin
  foreach t in array pub_tables loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- 14. Master Operations Views (Drop & recreate views safely; never lock base tables)
drop view if exists public.v_customer_master cascade;
drop view if exists public.v_customer_live_carts cascade;
drop view if exists public.v_customer_behavior_feed cascade;
drop view if exists public.v_customer_orders_master cascade;
drop view if exists public.v_customer_requests_and_support cascade;
drop view if exists public.v_category_order_analytics cascade;

create view public.v_customer_master
with (security_invoker = true) as
with activity_agg as (
  select
    user_id,
    count(*) as total_events,
    count(*) filter (where event_type in ('search_typed', 'voice_search', 'product_request')) as total_searches,
    max(search_query) filter (where search_query is not null) as last_search_query,
    max(created_at) as last_activity_at
  from public.user_activity_logs
  where user_id is not null
  group by user_id
),
order_agg as (
  select
    user_id,
    count(*) as total_orders,
    coalesce(sum(grand_total), 0) as lifetime_spend
  from public.orders
  where user_id is not null
  group by user_id
)
select
  p.id as user_id,
  coalesce(p.preferred_name, p.full_name, 'Passenger') as customer_name,
  p.phone as mobile_number,
  p.email,
  p.onboarding_completed,
  p.is_blocked,
  p.allow_ordering,
  p.vip_priority,
  p.custom_delivery_fee,
  p.custom_min_order,
  p.call_status,
  p.admin_notes,
  p.last_location->>'label' as live_location,
  p.last_pnr,
  p.last_train_no,
  p.last_train_name,
  p.last_coach,
  p.last_seat,
  cs.status as cart_status,
  cs.item_names as live_cart_items,
  coalesce(cs.item_total, 0) as live_cart_total,
  coalesce(aa.total_events, 0) as total_events,
  coalesce(aa.total_searches, 0) as total_searches,
  aa.last_search_query,
  coalesce(oa.total_orders, 0) as total_orders,
  coalesce(oa.lifetime_spend, 0) as lifetime_spend,
  to_char(coalesce(aa.last_activity_at, p.last_seen_at, p.updated_at) at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as last_seen_ist,
  coalesce(aa.last_activity_at, p.last_seen_at, p.updated_at) as last_seen_at
from public.profiles p
left join public.cart_sessions cs on cs.user_id = p.id
left join activity_agg aa on aa.user_id = p.id
left join order_agg oa on oa.user_id = p.id
order by last_seen_at desc nulls last;

create view public.v_customer_live_carts
with (security_invoker = true) as
select
  to_char(cs.updated_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as updated_ist,
  cs.updated_at,
  coalesce(cs.user_name, p.preferred_name, p.full_name, 'Passenger') as customer_name,
  coalesce(cs.user_phone, p.phone) as mobile_number,
  coalesce(cs.user_email, p.email) as email,
  cs.status,
  cs.item_count,
  cs.item_total,
  cs.item_names,
  cs.train_number,
  cs.pnr_number,
  cs.location_label,
  cs.items
from public.cart_sessions cs
left join public.profiles p on p.id = cs.user_id
order by cs.updated_at desc;

create view public.v_customer_behavior_feed
with (security_invoker = true) as
select
  to_char(l.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as time_ist,
  l.created_at,
  coalesce(l.user_name, p.preferred_name, p.full_name, 'Passenger') as customer_name,
  coalesce(l.user_phone, p.phone) as mobile_number,
  coalesce(l.user_email, p.email) as email,
  l.event_type,
  l.event_label,
  l.search_query,
  l.product_name,
  l.category_name,
  l.train_number,
  l.pnr_number,
  l.location_label,
  l.location_lat,
  l.location_lng,
  l.metadata
from public.user_activity_logs l
left join public.profiles p on p.id = l.user_id
order by l.created_at desc;

create view public.v_customer_orders_master
with (security_invoker = true) as
select
  to_char(o.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as ordered_at_ist,
  o.order_code,
  o.status,
  coalesce(o.user_name, p.preferred_name, p.full_name, 'Passenger') as customer_name,
  coalesce(o.user_phone, o.customer_phone, p.phone) as mobile_number,
  coalesce(o.user_email, p.email) as email,
  coalesce(p.vip_priority, false) as vip_priority,
  o.pnr_number,
  o.train_number,
  o.train_name,
  o.coach,
  o.seat_number,
  o.item_total,
  o.gst_amount,
  o.handling_fee,
  o.delivery_fee,
  o.grand_total,
  o.payment_method,
  o.category_ids,
  o.items,
  o.vendor_assignments,
  o.delivery_location->>'label' as delivery_gps_label,
  o.created_at
from public.orders o
left join public.profiles p on p.id = o.user_id
order by o.created_at desc;

create view public.v_customer_requests_and_support
with (security_invoker = true) as
select
  to_char(ps.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as time_ist,
  'item_request'::text as request_kind,
  coalesce(ps.user_name, p.preferred_name, p.full_name, 'Passenger') as customer_name,
  coalesce(ps.user_phone, p.phone) as mobile_number,
  coalesce(ps.user_email, p.email) as email,
  ps.suggestion_text as details,
  ps.train_number,
  null::text as pnr_number,
  ps.created_at
from public.product_suggestions ps
left join public.profiles p on p.id = ps.user_id
union all
select
  to_char(tr.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as time_ist,
  'train_request'::text as request_kind,
  coalesce(tr.user_name, p.preferred_name, p.full_name, 'Passenger') as customer_name,
  coalesce(tr.user_phone, p.phone) as mobile_number,
  coalesce(tr.user_email, p.email) as email,
  concat_ws(' • ', tr.train_number, tr.train_name, tr.station_code) as details,
  tr.train_number,
  tr.pnr_number,
  tr.created_at
from public.train_requests tr
left join public.profiles p on p.id = tr.user_id
union all
select
  to_char(cm.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI:SS AM') as time_ist,
  'support_message'::text as request_kind,
  cm.full_name as customer_name,
  coalesce(cm.phone, p.phone) as mobile_number,
  cm.email,
  concat('[', cm.topic, '] ', cm.message) as details,
  null::text as train_number,
  cm.pnr_number,
  cm.created_at
from public.contact_messages cm
left join public.profiles p on p.id = cm.user_id
order by created_at desc;

create view public.v_category_order_analytics
with (security_invoker = true) as
with ordered_stats as (
  select
    coalesce(elem->>'category', 'Uncategorized') as category_label,
    sum(coalesce((elem->>'item_count')::integer, (elem->>'itemCount')::integer, 0)) as total_ordered_units,
    sum(coalesce((elem->>'subtotal')::integer, 0)) as total_ordered_revenue
  from public.orders o,
       lateral jsonb_array_elements(coalesce(o.categorized_items, '[]'::jsonb)) as elem
  group by 1
),
active_cart_stats as (
  select
    coalesce(p.category_id, 'unknown') as category_id,
    sum(coalesce((item->>'quantity')::integer, 0)) as live_cart_units
  from public.cart_sessions cs,
       lateral jsonb_array_elements(coalesce(cs.items, '[]'::jsonb)) as item
  left join public.products p on p.id = coalesce(item->>'id', item->>'product_id')
  where cs.status = 'active'
  group by 1
)
select
  c.sort_order,
  c.id as category_id,
  c.name as category_name,
  count(pr.id) as total_skus,
  coalesce(acs.live_cart_units, 0) as live_cart_units,
  coalesce(os.total_ordered_units, 0) as total_ordered_units,
  coalesce(os.total_ordered_revenue, 0) as total_ordered_revenue
from public.categories c
left join public.products pr on pr.category_id = c.id and pr.in_stock = true
left join active_cart_stats acs on acs.category_id = c.id
left join ordered_stats os on lower(os.category_label) = lower(c.name)
group by c.sort_order, c.id, c.name, acs.live_cart_units, os.total_ordered_units, os.total_ordered_revenue
order by c.sort_order asc;

revoke all on public.v_customer_master from anon, authenticated;
revoke all on public.v_customer_live_carts from anon, authenticated;
revoke all on public.v_customer_behavior_feed from anon, authenticated;
revoke all on public.v_customer_orders_master from anon, authenticated;
revoke all on public.v_customer_requests_and_support from anon, authenticated;
revoke all on public.v_category_order_analytics from anon, authenticated;

-- 15. Sample Test Order Seed (Safe after all columns added above)
insert into public.orders (
  order_code, user_email, user_name, user_phone, customer_phone, pnr_number, journey_date,
  train_number, train_name, coach, seat_number, station_code, station_name,
  items, categorized_items, vendor_assignments, category_ids,
  item_total, gst_amount, handling_fee, delivery_fee, grand_total,
  payment_method, status
) values (
  'RQ-ANVT01',
  'test.anvt@railquick.in',
  'Aarav Sharma (ANVT Test)',
  '+91 9876543210',
  '+91 9876543210',
  '2415896320',
  to_char(now() at time zone 'Asia/Kolkata', 'DD-MM-YYYY'),
  '12558',
  'Sapt Kranti SF Express',
  'B3',
  '24 (SL)',
  'ANVT',
  'Anand Vihar Terminal',
  '[
    {"id":"bisleri-1l","name":"Bisleri Packaged Mineral Water","unit":"1 L","price":20,"quantity":2,"image_url":"/products/bisleri-1l.png","category_id":"water-drinks","inferred_category":"Water & Hydration"},
    {"id":"kurkure-masala-munch","name":"Kurkure Masala Munch","unit":"75 g","price":20,"quantity":2,"image_url":"/products/kurkure-masala-munch.png","category_id":"snacks","inferred_category":"Snacks & Biscuits"},
    {"id":"dolo-650","name":"Dolo 650mg Paracetamol Tablets","unit":"15 tabs","price":30,"quantity":1,"image_url":"/products/dolo-650.png","category_id":"medicines","inferred_category":"OTC Medicines & ORS"}
  ]'::jsonb,
  '[
    {"category":"Water & Hydration","item_count":2,"subtotal":40},
    {"category":"Snacks & Biscuits","item_count":2,"subtotal":40},
    {"category":"OTC Medicines & ORS","item_count":1,"subtotal":30}
  ]'::jsonb,
  '[
    {"vendor_id":"00000000-0000-4000-8000-000000000101","vendor_name":"ANVT Travel Essentials Mart","subtotal":80,"status":"pending_vendor"},
    {"vendor_id":"00000000-0000-4000-8000-000000000103","vendor_name":"ANVT Rail Medical & Travel Tech","subtotal":30,"status":"pending_vendor"}
  ]'::jsonb,
  array['water-drinks', 'snacks', 'medicines'],
  110, 6, 5, 20, 141, 'UPI on Seat Delivery', 'pending_vendor'
) on conflict (order_code) do nothing;

-- ============================================================================
-- LIVE SUPABASE CONTROL, BROADCAST POPUPS & GHOST-TRACKING CHEAT SHEET
-- ============================================================================
-- 1) Send Instant Popup INSIDE App + Notification OUTSIDE App (All Users):
--    insert into public.app_popups (title, message, cta_label, send_inside, send_outside, is_active)
--    values ('Express Halts Open!', 'Order snacks & Dolo 650 directly to your berth at ANVT.', 'Shop Now', true, true, true);
--
-- 2) Targeted Popup to One Passenger by Mobile Number:
--    insert into public.app_popups (title, message, target_phone, send_inside, send_outside, is_active)
--    values ('Order Update', 'Runner is near your coach!', '9876543210', true, true, true);
--
-- 3) View 360° Customer Directory / Live Carts / Behavior Feed / Orders:
--    select * from public.v_customer_master;
--    select * from public.v_customer_live_carts;
--    select * from public.v_customer_behavior_feed limit 100;
--    select * from public.v_customer_orders_master;
-- ============================================================================

-- Clean up temporary DDL guard helpers so public schema stays tidy
drop function if exists public._rq_add_col_if_missing(text, text, text);
drop function if exists public._rq_enable_rls(text);
drop function if exists public._rq_ensure_policy(text, text, text);

notify pgrst, 'reload schema';
