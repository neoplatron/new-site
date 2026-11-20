-- ==========================================
-- Partner network: dealers, distributors and franchises
-- (directory, permissions, sales, purchase orders, stock, MOQ, warranty view)
--
-- Partners log in to their own portals (/dealer, /distributor, /franchise).
-- They are linked through partners.user_id and are NEVER given a user_roles row,
-- so none of the staff policies (leads, timesheet, warranty admin) apply to them.
-- ==========================================

-- ------------------------------------------
-- 0. Security fixes needed before partners can log in
-- ------------------------------------------

-- Leads access was "any row in user_roles". Make it explicit so new roles do not inherit it.
create or replace function public.has_staff_role()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('master', 'admin', 'telecaller')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles where user_id = auth.uid() and role in ('master', 'admin')
  );
$$;

-- The staff whitelist was readable by every logged-in user (staff emails would leak to partners).
-- Each user may read their own row (useAdminRole needs it); master and admin read all.
drop policy if exists "Allow read access to whitelist for authenticated users" on public.admin_whitelist;
drop policy if exists "Read own whitelist row or all for admins" on public.admin_whitelist;
create policy "Read own whitelist row or all for admins"
  on public.admin_whitelist for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) or public.is_admin());

drop policy if exists "Allow read access to user_roles for authenticated users" on public.user_roles;
drop policy if exists "Read own role or all for admins" on public.user_roles;
create policy "Read own role or all for admins"
  on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- "Revoke" on Team & Roles only removed the whitelist row; the role (and database access) stayed.
create or replace function public.on_whitelist_delete()
returns trigger language plpgsql security definer set search_path = public, auth as $$
begin
  delete from public.user_roles ur
   using auth.users u
   where ur.user_id = u.id and lower(u.email) = lower(old.email);
  return old;
end;
$$;
drop trigger if exists admin_whitelist_after_delete on public.admin_whitelist;
create trigger admin_whitelist_after_delete
  after delete on public.admin_whitelist
  for each row execute procedure public.on_whitelist_delete();

-- ------------------------------------------
-- 1. Products
-- ------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sku text,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
insert into public.products (name, sort) values
  ('PLATRON 2W/3W', 1),
  ('PLATRON 4W 1.8', 2),
  ('PLATRON 4W 3.0', 3);

-- ------------------------------------------
-- 2. Category settings: default permissions, MOQ and low-stock level per partner type
-- ------------------------------------------
create table public.partner_type_settings (
  type text primary key check (type in ('dealer', 'distributor', 'franchise')),
  permissions jsonb not null default '{}'::jsonb,
  default_moq int check (default_moq >= 0),
  default_low_stock int not null default 5 check (default_low_stock >= 0),
  updated_at timestamptz not null default now()
);

insert into public.partner_type_settings (type, default_moq, default_low_stock, permissions) values
  ('dealer', null, 5, '{
    "sales.view": true, "sales.create": true, "stock.view": true, "moq.view": true,
    "orders.view": true, "orders.create": true, "warranty.view": true,
    "network.view": false, "reports.export": false, "profile.edit": true }'),
  ('franchise', 35, 5, '{
    "sales.view": true, "sales.create": true, "stock.view": true, "moq.view": true,
    "orders.view": true, "orders.create": true, "warranty.view": true,
    "network.view": false, "reports.export": true, "profile.edit": true }'),
  ('distributor', 200, 20, '{
    "sales.view": true, "sales.create": true, "stock.view": true, "moq.view": true,
    "orders.view": true, "orders.create": true, "warranty.view": true,
    "network.view": true, "reports.export": true, "profile.edit": true }');

-- ------------------------------------------
-- 3. Partners
-- ------------------------------------------
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'dealer' check (type in ('dealer', 'distributor', 'franchise')),
  business_name text not null,
  contact_person text,
  mobile text,
  email text,
  address text,
  city text,
  state text,
  gst_number text,
  -- 8-digit code customers enter on the warranty form (warranty_registrations.seller_code_used).
  seller_code text not null unique
    default lpad((floor(random() * 90000000) + 10000000)::bigint::text, 8, '0'),
  parent_id uuid references public.partners(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  user_id uuid unique references auth.users(id) on delete set null,
  login_email text,
  permission_overrides jsonb not null default '{}'::jsonb,
  moq_override int check (moq_override >= 0),
  low_stock_threshold int check (low_stock_threshold >= 0),
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);
create index partners_type_idx on public.partners (type);
create index partners_parent_idx on public.partners (parent_id);

-- Only dealers and franchises can sit under a distributor.
create or replace function public.partners_check_parent()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  if new.parent_id is not null then
    if new.type = 'distributor' then
      raise exception 'A distributor cannot be placed under another distributor';
    end if;
    if not exists (select 1 from public.partners where id = new.parent_id and type = 'distributor') then
      raise exception 'The parent partner must be a distributor';
    end if;
  end if;
  return new;
end;
$$;
create trigger partners_before_write
  before insert or update on public.partners
  for each row execute procedure public.partners_check_parent();

-- Existing sellers become dealers with the same id and code, so past warranty registrations
-- (seller_code_used / seller_id) line up with the new partner records. The old table is kept
-- as sellers_legacy for reference and closed to the API.
do $$
declare
  fk record;
begin
  if to_regclass('public.sellers') is not null then
    insert into public.partners (id, type, business_name, seller_code, address, mobile, email, created_at)
    select s.id, 'dealer', s.name, s.seller_code, s.address, s.phone, s.email, s.created_at
      from public.sellers s
    on conflict do nothing;

    -- warranty_registrations.seller_id may point at sellers; point it at partners instead.
    for fk in
      select con.conname
        from pg_constraint con
       where con.conrelid = 'public.warranty_registrations'::regclass
         and con.contype = 'f'
         and con.confrelid = 'public.sellers'::regclass
    loop
      execute format('alter table public.warranty_registrations drop constraint %I', fk.conname);
    end loop;

    alter table public.sellers rename to sellers_legacy;
    revoke all on public.sellers_legacy from anon, authenticated;
  end if;
end;
$$;

do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'warranty_registrations' and column_name = 'seller_id')
     and not exists (select 1 from pg_constraint where conname = 'warranty_registrations_partner_fkey') then
    -- NOT VALID: old rows are not re-checked (some may reference sellers deleted long ago).
    alter table public.warranty_registrations
      add constraint warranty_registrations_partner_fkey
      foreign key (seller_id) references public.partners(id) on delete set null not valid;
  end if;
end;
$$;

-- ------------------------------------------
-- 4. Partner helpers (used by policies and the portal)
-- ------------------------------------------
create or replace function public.my_partner_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.partners where user_id = auth.uid() and status = 'active';
$$;

-- Effective permission = per-partner override, else the category default, else false.
create or replace function public.partner_can(perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select coalesce((p.permission_overrides ->> perm)::boolean, (s.permissions ->> perm)::boolean, false)
      from public.partners p
      join public.partner_type_settings s on s.type = p.type
     where p.user_id = auth.uid() and p.status = 'active'
  ), false);
$$;

-- Partner ids the signed-in partner may read: itself, plus linked dealers/franchises when it
-- has network.view.
create or replace function public.partner_scope_ids()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(c.id), '{}'::uuid[])
    from public.partners me
    join public.partners c
      on c.id = me.id or (c.parent_id = me.id and public.partner_can('network.view'))
   where me.user_id = auth.uid() and me.status = 'active';
$$;

-- ------------------------------------------
-- 5. Sales, purchase orders, stock
-- ------------------------------------------
create table public.partner_sales (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  product_id uuid not null references public.products(id),
  quantity int not null check (quantity > 0),
  sold_at timestamptz not null default now(),
  invoice_number text,
  invoice_date date,
  customer_name text,
  customer_mobile text,
  vehicle_number text,
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index partner_sales_partner_idx on public.partner_sales (partner_id, sold_at desc);
create index partner_sales_sold_idx on public.partner_sales (sold_at desc);

create sequence public.purchase_order_seq;

create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default
    ('PO-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('public.purchase_order_seq')::text, 4, '0')),
  partner_id uuid not null references public.partners(id) on delete restrict,
  status text not null default 'submitted'
    check (status in ('submitted', 'received', 'processing', 'dispatched', 'delivered', 'cancelled')),
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  delivered_at timestamptz
);
create index purchase_orders_partner_idx on public.purchase_orders (partner_id, created_at desc);
create index purchase_orders_status_idx on public.purchase_orders (status);

create table public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.purchase_orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity int not null check (quantity > 0),
  unique (order_id, product_id)
);

-- Status history and follow-up notes for an order.
create table public.purchase_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.purchase_orders(id) on delete cascade,
  status text,
  note text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_by_email text default (auth.jwt() ->> 'email'),
  created_at timestamptz not null default now()
);
create index purchase_order_events_order_idx on public.purchase_order_events (order_id, created_at);

-- Every stock change is a row; current stock = sum(qty). Sales and delivered orders are
-- written by triggers; opening stock, adjustments and returns are entered by admins.
create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  product_id uuid not null references public.products(id),
  qty int not null check (qty <> 0),
  kind text not null check (kind in ('opening', 'order_delivered', 'sale', 'adjustment', 'return')),
  ref_id uuid,
  note text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index stock_movements_partner_idx on public.stock_movements (partner_id, product_id);
create index stock_movements_ref_idx on public.stock_movements (ref_id);

create view public.partner_stock with (security_invoker = true) as
  select partner_id, product_id, sum(qty)::int as qty
    from public.stock_movements
   group by partner_id, product_id;

-- Sale recorded / changed / deleted -> matching stock movement.
create or replace function public.partner_sales_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.stock_movements (partner_id, product_id, qty, kind, ref_id, created_by, created_at)
    values (new.partner_id, new.product_id, -new.quantity, 'sale', new.id, new.created_by, new.sold_at);
  elsif tg_op = 'UPDATE' then
    update public.stock_movements
       set partner_id = new.partner_id, product_id = new.product_id, qty = -new.quantity, created_at = new.sold_at
     where ref_id = new.id and kind = 'sale';
  elsif tg_op = 'DELETE' then
    delete from public.stock_movements where ref_id = old.id and kind = 'sale';
    return old;
  end if;
  return new;
end;
$$;
create trigger partner_sales_after_write
  after insert or update or delete on public.partner_sales
  for each row execute procedure public.partner_sales_stock();

create or replace function public.purchase_orders_before_update()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  if new.status = 'delivered' and old.status <> 'delivered' then
    new.delivered_at = now();
  elsif new.status <> 'delivered' then
    new.delivered_at = null;
  end if;
  return new;
end;
$$;
create trigger purchase_orders_before_update
  before update on public.purchase_orders
  for each row execute procedure public.purchase_orders_before_update();

-- Delivered -> stock added once. Moved back out of delivered -> those rows removed again.
create or replace function public.purchase_orders_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'delivered' and old.status <> 'delivered' then
    delete from public.stock_movements where ref_id = new.id and kind = 'order_delivered';
    insert into public.stock_movements (partner_id, product_id, qty, kind, ref_id, note, created_by)
    select new.partner_id, i.product_id, i.quantity, 'order_delivered', new.id, new.order_number, auth.uid()
      from public.purchase_order_items i
     where i.order_id = new.id;
  elsif old.status = 'delivered' and new.status <> 'delivered' then
    delete from public.stock_movements where ref_id = new.id and kind = 'order_delivered';
  end if;
  return new;
end;
$$;
create trigger purchase_orders_after_update
  after update of status on public.purchase_orders
  for each row execute procedure public.purchase_orders_stock();

-- ------------------------------------------
-- 6. Row level security
-- ------------------------------------------
alter table public.products enable row level security;
alter table public.partner_type_settings enable row level security;
alter table public.partners enable row level security;
alter table public.partner_sales enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.purchase_order_items enable row level security;
alter table public.purchase_order_events enable row level security;
alter table public.stock_movements enable row level security;

-- Products and category settings: readable by any signed-in user, edited by admins.
create policy "Signed-in users read products" on public.products for select to authenticated using (true);
create policy "Admins manage products" on public.products for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Signed-in users read partner settings" on public.partner_type_settings for select to authenticated using (true);
create policy "Admins manage partner settings" on public.partner_type_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Partners: admins see all; a partner sees itself (and linked partners with network.view).
-- Partners edit their own profile only through update_my_partner_profile().
create policy "Read partners" on public.partners for select to authenticated
  using ((select public.is_admin()) or id = any(public.partner_scope_ids()));
create policy "Admins add partners" on public.partners for insert to authenticated
  with check ((select public.is_admin()));
create policy "Admins edit partners" on public.partners for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Master deletes partners" on public.partners for delete to authenticated
  using ((select public.is_master()));

-- Sales
create policy "Read sales" on public.partner_sales for select to authenticated
  using (
    (select public.is_admin())
    or (partner_id = any(public.partner_scope_ids()) and (select public.partner_can('sales.view')))
  );
create policy "Record sales" on public.partner_sales for insert to authenticated
  with check (
    (select public.is_admin())
    or (partner_id = (select public.my_partner_id())
        and (select public.partner_can('sales.create'))
        and created_by = auth.uid())
  );
create policy "Admins edit sales" on public.partner_sales for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete sales" on public.partner_sales for delete to authenticated
  using ((select public.is_admin()));

-- Orders: created only through create_purchase_order(); status changed by admins.
create policy "Read orders" on public.purchase_orders for select to authenticated
  using (
    (select public.is_admin())
    or (partner_id = any(public.partner_scope_ids()) and (select public.partner_can('orders.view')))
  );
create policy "Admins edit orders" on public.purchase_orders for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Master deletes orders" on public.purchase_orders for delete to authenticated
  using ((select public.is_master()));

-- Items and events follow the visibility of their order (the subquery runs under the order's policy).
create policy "Read order items" on public.purchase_order_items for select to authenticated
  using (exists (select 1 from public.purchase_orders o where o.id = order_id));
create policy "Admins manage order items" on public.purchase_order_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Read order events" on public.purchase_order_events for select to authenticated
  using (exists (select 1 from public.purchase_orders o where o.id = order_id));
create policy "Admins add order notes" on public.purchase_order_events for insert to authenticated
  with check ((select public.is_admin()) and created_by = auth.uid());

-- Stock
create policy "Read stock" on public.stock_movements for select to authenticated
  using (
    (select public.is_admin())
    or (partner_id = any(public.partner_scope_ids()) and (select public.partner_can('stock.view')))
  );
create policy "Admins adjust stock" on public.stock_movements for insert to authenticated
  with check ((select public.is_admin()) and kind in ('opening', 'adjustment', 'return'));
create policy "Admins remove manual stock rows" on public.stock_movements for delete to authenticated
  using ((select public.is_admin()) and kind in ('opening', 'adjustment', 'return'));

-- ------------------------------------------
-- 7. Functions called by the app
-- ------------------------------------------

-- Portal bootstrap: the signed-in partner, its parent's name and its effective permissions.
create or replace function public.my_partner()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'partner', to_jsonb(p) - 'permission_overrides' - 'notes' - 'created_by',
    'parent_name', (select business_name from public.partners where id = p.parent_id),
    'permissions', s.permissions || p.permission_overrides,
    'default_moq', s.default_moq,
    'low_stock', coalesce(p.low_stock_threshold, s.default_low_stock)
  )
    from public.partners p
    join public.partner_type_settings s on s.type = p.type
   where p.user_id = auth.uid();
$$;

create or replace function public.update_my_partner_profile(profile jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.partner_can('profile.edit') then
    raise exception 'You do not have permission to edit your profile';
  end if;
  update public.partners set
    contact_person = nullif(trim(profile ->> 'contact_person'), ''),
    mobile = nullif(trim(profile ->> 'mobile'), ''),
    email = nullif(trim(profile ->> 'email'), ''),
    address = nullif(trim(profile ->> 'address'), ''),
    city = nullif(trim(profile ->> 'city'), ''),
    state = nullif(trim(profile ->> 'state'), ''),
    gst_number = nullif(trim(profile ->> 'gst_number'), '')
  where id = public.my_partner_id();
end;
$$;

-- items: [{ "product_id": "...", "quantity": 10 }, ...]. Admins may pass for_partner to order
-- on a partner's behalf; partners always order for themselves.
create or replace function public.create_purchase_order(items jsonb, notes text default null, for_partner uuid default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  pid uuid;
  ord public.purchase_orders;
begin
  if for_partner is not null and public.is_admin() then
    pid := for_partner;
  else
    pid := public.my_partner_id();
    if pid is null or not public.partner_can('orders.create') then
      raise exception 'You do not have permission to place orders';
    end if;
  end if;

  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Add at least one product';
  end if;
  if exists (
    select 1 from jsonb_array_elements(items) e
     where coalesce((e ->> 'quantity')::int, 0) <= 0
        or not exists (select 1 from public.products pr where pr.id = (e ->> 'product_id')::uuid and pr.active)
  ) then
    raise exception 'Every line needs an active product and a quantity above zero';
  end if;

  insert into public.purchase_orders (partner_id, notes)
  values (pid, nullif(trim(notes), ''))
  returning * into ord;

  insert into public.purchase_order_items (order_id, product_id, quantity)
  select ord.id, (e ->> 'product_id')::uuid, sum((e ->> 'quantity')::int)
    from jsonb_array_elements(items) e
   group by (e ->> 'product_id')::uuid;

  insert into public.purchase_order_events (order_id, status, note) values (ord.id, 'submitted', nullif(trim(notes), ''));
  return to_json(ord);
end;
$$;

create or replace function public.set_order_status(order_id uuid, new_status text, note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change order status';
  end if;
  update public.purchase_orders set status = new_status where id = order_id;
  if not found then
    raise exception 'Order not found';
  end if;
  insert into public.purchase_order_events (order_id, status, note) values (order_id, new_status, nullif(trim(note), ''));
end;
$$;

-- Monthly MOQ: kits ordered in the month (all orders except cancelled, by order date in IST)
-- against the partner's MOQ. Change the order filter here if MOQ should count only
-- approved or delivered orders.
create or replace function public.moq_status(month date default (now() at time zone 'Asia/Kolkata')::date)
returns table (partner_id uuid, moq int, ordered int, pending int)
language sql stable security definer set search_path = public as $$
  with m as (select date_trunc('month', month)::date as start),
  visible as (
    select p.*
      from public.partners p
     where public.is_admin()
        or (p.id = any(public.partner_scope_ids()) and public.partner_can('moq.view'))
  ),
  ordered as (
    select o.partner_id, sum(i.quantity)::int as qty
      from public.purchase_orders o
      join public.purchase_order_items i on i.order_id = o.id, m
     where o.status <> 'cancelled'
       and (o.created_at at time zone 'Asia/Kolkata')::date >= m.start
       and (o.created_at at time zone 'Asia/Kolkata')::date < (m.start + interval '1 month')::date
     group by o.partner_id
  )
  select v.id,
         coalesce(v.moq_override, s.default_moq),
         coalesce(od.qty, 0),
         greatest(coalesce(v.moq_override, s.default_moq, 0) - coalesce(od.qty, 0), 0)
    from visible v
    join public.partner_type_settings s on s.type = v.type
    left join ordered od on od.partner_id = v.id;
$$;

-- Warranty registrations made with a partner's seller code (light columns only).
-- Admins may pass a partner id; partners get their own (and linked partners' with network.view).
create or replace function public.partner_warranties(for_partner uuid default null)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  codes text[];
begin
  if public.is_admin() then
    select array_agg(seller_code) into codes from public.partners
     where for_partner is null or id = for_partner;
  elsif public.partner_can('warranty.view') then
    select array_agg(seller_code) into codes from public.partners
     where id = any(public.partner_scope_ids());
  else
    return '[]'::json;
  end if;

  return (
    select coalesce(json_agg(r order by r.created_at desc), '[]'::json)
      from (
        select w.id, w.verification_uid, w.warranty_type, w.customer_name, w.phone, w.city, w.state,
               w.product_type, w.vehicle_number, w.installation_date, w.invoice_number,
               w.seller_code_used, w.created_at
          from public.warranty_registrations w
         where w.seller_code_used = any(codes)
      ) r
  );
end;
$$;

-- Public warranty form: check a seller code without exposing the partner list.
create or replace function public.validate_seller_code(code text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'name', business_name, 'address', address)
    from public.partners
   where seller_code = trim(code) and status = 'active';
$$;

revoke execute on function
  public.my_partner(), public.update_my_partner_profile(jsonb),
  public.create_purchase_order(jsonb, text, uuid), public.set_order_status(uuid, text, text),
  public.moq_status(date), public.partner_warranties(uuid)
  from public, anon;
grant execute on function
  public.my_partner(), public.update_my_partner_profile(jsonb),
  public.create_purchase_order(jsonb, text, uuid), public.set_order_status(uuid, text, text),
  public.moq_status(date), public.partner_warranties(uuid)
  to authenticated;
grant execute on function public.validate_seller_code(text) to anon, authenticated;
