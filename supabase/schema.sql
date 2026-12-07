-- ════════════════════════════════════════════════════════════════
--  Eli's Cakes — esquema de base de datos (Supabase / PostgreSQL)
--  Ejecuta este archivo completo en Supabase → SQL Editor.
--  Es idempotente: puedes volver a ejecutarlo sin perder datos.
-- ════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ───────────── Utilidad: updated_at automático ─────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ───────────── Categorías ─────────────
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null check (char_length(name) between 2 and 60),
  description text,
  image_url   text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ───────────── Productos ─────────────
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid not null references public.categories(id) on delete restrict,
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name          text not null check (char_length(name) between 2 and 120),
  description   text,
  price         numeric(10,2) check (price is null or price >= 0),
  is_quote_only boolean not null default false, -- pasteles: sin precio, se cotizan
  image_url     text,
  is_featured   boolean not null default false,
  is_active     boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint products_price_required check (is_quote_only or price is not null)
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_idx on public.products (is_active, sort_order);

-- ───────────── Promociones ─────────────
create table if not exists public.promotions (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  subtitle       text,
  description    text,
  badge          text,
  theme          text not null default 'general'
                 check (theme in ('general','navidad','sanvalentin','madre','padre','cumpleanos','temporada')),
  image_url      text,
  discount_type  text not null default 'ninguno'
                 check (discount_type in ('ninguno','porcentaje','monto','2x1')),
  discount_value numeric(10,2) not null default 0 check (discount_value >= 0),
  product_id     uuid references public.products(id) on delete set null,
  starts_at      date,
  ends_at        date,
  is_active      boolean not null default true,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint promotions_dates check (starts_at is null or ends_at is null or starts_at <= ends_at),
  constraint promotions_pct check (discount_type <> 'porcentaje' or discount_value <= 100)
);
create index if not exists promotions_product_idx on public.promotions (product_id);

-- ───────────── Clientes ─────────────
create table if not exists public.customers (
  id            uuid primary key default gen_random_uuid(),
  first_name    text not null,
  last_name     text not null,
  phone         text not null unique,
  email         text,
  orders_count  integer not null default 0,
  total_spent   numeric(12,2) not null default 0,
  last_order_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ───────────── Pedidos ─────────────
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique,
  customer_id       uuid references public.customers(id) on delete set null,
  first_name        text not null,
  last_name         text not null,
  phone             text not null,
  email             text,
  delivery_method   text not null check (delivery_method in ('recoger','domicilio')),
  address           text,
  address_reference text,
  lat               double precision,
  lng               double precision,
  payment_method    text not null check (payment_method in ('transferencia','tarjeta')), -- tarjeta = POS o enlace de pago
  payment_status    text not null default 'pendiente'
                    check (payment_status in ('pendiente','pagado','fallido','reembolsado')),
  status            text not null default 'nuevo'
                    check (status in ('nuevo','confirmado','en_preparacion','listo','en_camino','entregado','cancelado')),
  subtotal          numeric(12,2) not null,
  discount          numeric(12,2) not null default 0,
  shipping          numeric(12,2) not null default 0,
  total             numeric(12,2) not null,
  notes             text,
  proof_path        text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint orders_address_required check (delivery_method = 'recoger' or address is not null)
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_customer_idx on public.orders (customer_id);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  unit_price  numeric(10,2) not null,
  quantity    integer not null check (quantity between 1 and 999),
  discount    numeric(10,2) not null default 0,
  line_total  numeric(12,2) not null,
  promo_label text
);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

-- ───────────── Cotizaciones de pasteles ─────────────
create table if not exists public.quotes (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid references public.products(id) on delete set null,
  product_name text not null,
  first_name   text not null,
  last_name    text not null,
  phone        text not null,
  event_date   date,
  portions     text,
  flavor       text,
  message      text,
  status       text not null default 'nueva' check (status in ('nueva','respondida','aceptada','descartada')),
  created_at   timestamptz not null default now()
);
create index if not exists quotes_created_idx on public.quotes (created_at desc);
create index if not exists quotes_product_idx on public.quotes (product_id);

-- ───────────── Triggers updated_at ─────────────
do $$
declare t text;
begin
  foreach t in array array['categories','products','promotions','customers','orders'] loop
    execute format('drop trigger if exists %I_updated_at on public.%I', t, t);
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ════════════════════════════════════════════════════════════════
--  Seguridad: RLS
--  • El público (anon) solo puede LEER categorías, productos y promociones activas.
--  • Pedidos, clientes y cotizaciones NO son accesibles desde el navegador:
--    se escriben/leen exclusivamente desde el servidor con la clave secreta,
--    después de validar los datos (tienda) o la sesión del administrador (panel).
-- ════════════════════════════════════════════════════════════════
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.promotions  enable row level security;
alter table public.customers   enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.quotes      enable row level security;

drop policy if exists "Lectura pública de categorías activas" on public.categories;
create policy "Lectura pública de categorías activas" on public.categories
  for select to anon, authenticated using (is_active);

drop policy if exists "Lectura pública de productos activos" on public.products;
create policy "Lectura pública de productos activos" on public.products
  for select to anon, authenticated using (is_active);

drop policy if exists "Lectura pública de promociones activas" on public.promotions;
create policy "Lectura pública de promociones activas" on public.promotions
  for select to anon, authenticated using (is_active);

-- Permisos explícitos de la Data API (solo lectura en catálogo)
revoke all on public.customers, public.orders, public.order_items, public.quotes from anon, authenticated;
grant select on public.categories, public.products, public.promotions to anon, authenticated;
grant all on all tables in schema public to service_role;

-- ════════════════════════════════════════════════════════════════
--  Almacenamiento
--  • productos: público (fotos del catálogo). Solo el servidor sube archivos.
--  • comprobantes: privado. Solo el servidor sube y genera enlaces firmados.
-- ════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
