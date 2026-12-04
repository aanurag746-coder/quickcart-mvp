-- QUICKCART initial schema
-- Run this in Supabase SQL Editor. This schema is a foundation, not a substitute
-- for a production security review before accepting real customer orders.

create extension if not exists pgcrypto;

create type public.user_role as enum ('customer', 'admin', 'shop_owner', 'delivery_partner');
create type public.store_type as enum ('warehouse', 'partner_shop');
create type public.order_status as enum ('placed', 'confirmed', 'packing', 'ready_for_pickup', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled');
create type public.payment_method as enum ('cod', 'upi', 'online');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text unique,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text default 'Home',
  address_line text not null,
  landmark text,
  city text not null default 'Gaya',
  state text not null default 'Bihar',
  postal_code text,
  latitude double precision,
  longitude double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  store_type public.store_type not null,
  owner_user_id uuid references public.profiles(id),
  address text not null,
  city text not null default 'Gaya',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_hi text not null,
  description text,
  category text not null,
  category_hi text not null,
  unit text not null,
  emoji text default '🛒',
  image_url text,
  price_paise integer not null check (price_paise >= 0),
  in_stock boolean not null default true, -- MVP display flag; production availability must be derived from inventory
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0 and reserved_quantity <= quantity),
  updated_at timestamptz not null default now(),
  unique(store_id, product_id)
);

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null default 'Gaya',
  postal_codes text[] default '{}',
  is_active boolean not null default true,
  delivery_fee_paise integer not null default 2000 check (delivery_fee_paise >= 0),
  target_minutes integer not null default 30 check (target_minutes > 0)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_id uuid not null references public.profiles(id),
  address_id uuid not null references public.addresses(id),
  store_id uuid references public.stores(id),
  status public.order_status not null default 'placed',
  payment_method public.payment_method not null default 'cod',
  payment_status public.payment_status not null default 'pending',
  subtotal_paise integer not null check (subtotal_paise >= 0),
  delivery_fee_paise integer not null default 0 check (delivery_fee_paise >= 0),
  total_paise integer not null check (total_paise >= 0),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  product_name_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_paise integer not null check (unit_price_paise >= 0),
  line_total_paise integer not null check (line_total_paise >= 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  provider text,
  provider_payment_id text unique,
  amount_paise integer not null check (amount_paise >= 0),
  status public.payment_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.delivery_assignments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  delivery_partner_id uuid not null references public.profiles(id),
  assigned_at timestamptz not null default now(),
  picked_up_at timestamptz,
  delivered_at timestamptz,
  unique(order_id)
);

create index products_active_category_idx on public.products(is_active, category);
create index inventory_store_product_idx on public.inventory(store_id, product_id);
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index orders_status_created_idx on public.orders(status, created_at desc);

-- Enable RLS. Public visitors may read active catalogue items only.
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.inventory enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.delivery_assignments enable row level security;

create policy "Anyone can read active products" on public.products
for select using (is_active = true);

create policy "Anyone can read active stores" on public.stores
for select using (is_active = true);

create policy "Anyone can read active delivery zones" on public.delivery_zones
for select using (is_active = true);

create policy "Users read own profile" on public.profiles
for select to authenticated using (id = auth.uid());

create policy "Users update own profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Users manage own addresses" on public.addresses
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "Customers read own orders" on public.orders
for select to authenticated using (customer_id = auth.uid());

create policy "Customers read own order items" on public.order_items
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
);

create policy "Customers read own payments" on public.payments
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
);

-- IMPORTANT:
-- Do not add public INSERT policies for orders, payments, inventory or assignments.
-- Create orders through a trusted server endpoint / database function that validates:
-- authenticated customer, address ownership, active store, current price, stock,
-- delivery zone, totals and inventory reservation in one transaction.
-- Never expose Supabase service_role keys in browser code.
