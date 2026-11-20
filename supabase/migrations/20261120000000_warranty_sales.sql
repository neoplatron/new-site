-- ==========================================
-- A customer registering a warranty with a partner's seller code is a sale for that partner.
-- The sale is created automatically (and stock goes down), so partners and management see
-- real customer sales without anyone typing them in twice.
-- ==========================================

-- Sales can come from the warranty form, and the installed product may not match a kit.
alter table public.partner_sales alter column product_id drop not null;
alter table public.partner_sales add column if not exists source text not null default 'manual'
  check (source in ('manual', 'warranty'));
alter table public.partner_sales add column if not exists warranty_id uuid
  references public.warranty_registrations(id) on delete cascade;
alter table public.partner_sales add column if not exists kit_serial_number text;
alter table public.partner_sales add column if not exists product_label text;
create unique index if not exists partner_sales_warranty_idx on public.partner_sales (warranty_id);

-- Stock only moves for sales that name a kit.
create or replace function public.partner_sales_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.product_id is not null then
      insert into public.stock_movements (partner_id, product_id, qty, kind, ref_id, created_by, created_at)
      values (new.partner_id, new.product_id, -new.quantity, 'sale', new.id, new.created_by, new.sold_at);
    end if;
  elsif tg_op = 'UPDATE' then
    delete from public.stock_movements where ref_id = new.id and kind = 'sale';
    if new.product_id is not null then
      insert into public.stock_movements (partner_id, product_id, qty, kind, ref_id, created_by, created_at)
      values (new.partner_id, new.product_id, -new.quantity, 'sale', new.id, new.created_by, new.sold_at);
    end if;
  elsif tg_op = 'DELETE' then
    delete from public.stock_movements where ref_id = old.id and kind = 'sale';
    return old;
  end if;
  return new;
end;
$$;

-- Warranty form product text -> kit.
create or replace function public.kit_for_installed_product(label text)
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.products
   where name = case
     when label ilike '2/3%' then 'PLATRON 2W/3W'
     when label ilike '4wheeler 1.8%' then 'PLATRON 4W 1.8'
     when label ilike '4wheeler 3.0%' then 'PLATRON 4W 3.0'
   end;
$$;

-- New warranty registration -> sale for the partner whose seller code was used.
create or replace function public.warranty_to_partner_sale()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  pid uuid;
  existing uuid;
begin
  select id into pid from public.partners
   where status = 'active'
     and (seller_code = nullif(trim(new.seller_code_used), '') or id = new.seller_id)
   order by (seller_code = nullif(trim(new.seller_code_used), '')) desc
   limit 1;
  if pid is null then
    return new;
  end if;

  -- The partner may already have entered this invoice by hand: link it instead of counting twice.
  select id into existing from public.partner_sales
   where partner_id = pid and warranty_id is null
     and invoice_number is not null and invoice_number = new.invoice_number
   limit 1;

  if existing is not null then
    update public.partner_sales
       set warranty_id = new.id,
           kit_serial_number = new.kit_serial_number,
           product_label = new.install_product_type,
           customer_name = coalesce(customer_name, new.customer_name),
           customer_mobile = coalesce(customer_mobile, new.phone),
           vehicle_number = coalesce(vehicle_number, new.vehicle_number)
     where id = existing;
  else
    insert into public.partner_sales (
      partner_id, product_id, quantity, sold_at, invoice_number, invoice_date,
      customer_name, customer_mobile, vehicle_number, notes,
      source, warranty_id, kit_serial_number, product_label, created_by
    ) values (
      pid, public.kit_for_installed_product(new.install_product_type), 1, new.registration_date,
      new.invoice_number, new.invoice_date, new.customer_name, new.phone, new.vehicle_number,
      'Added automatically from warranty registration ' || new.verification_uid,
      'warranty', new.id, new.kit_serial_number, new.install_product_type, null
    );
  end if;
  return new;
exception when others then
  -- A problem here must never block the customer's warranty registration.
  raise warning 'warranty_to_partner_sale failed for %: %', new.id, sqlerrm;
  return new;
end;
$$;

drop trigger if exists warranty_registrations_to_sale on public.warranty_registrations;
create trigger warranty_registrations_to_sale
  after insert on public.warranty_registrations
  for each row execute procedure public.warranty_to_partner_sale();
