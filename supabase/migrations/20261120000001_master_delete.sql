-- Master admin can delete anything. Partners, products and orders used to be protected by
-- "restrict" links; they now remove their own history with them (the app asks for confirmation).

alter table public.partner_sales drop constraint if exists partner_sales_partner_id_fkey;
alter table public.partner_sales add constraint partner_sales_partner_id_fkey
  foreign key (partner_id) references public.partners(id) on delete cascade;

alter table public.purchase_orders drop constraint if exists purchase_orders_partner_id_fkey;
alter table public.purchase_orders add constraint purchase_orders_partner_id_fkey
  foreign key (partner_id) references public.partners(id) on delete cascade;

alter table public.stock_movements drop constraint if exists stock_movements_partner_id_fkey;
alter table public.stock_movements add constraint stock_movements_partner_id_fkey
  foreign key (partner_id) references public.partners(id) on delete cascade;

-- Deleting a product keeps the sale record (shown as "kit not specified") and removes order lines and stock rows.
alter table public.partner_sales drop constraint if exists partner_sales_product_id_fkey;
alter table public.partner_sales add constraint partner_sales_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

alter table public.purchase_order_items drop constraint if exists purchase_order_items_product_id_fkey;
alter table public.purchase_order_items add constraint purchase_order_items_product_id_fkey
  foreign key (product_id) references public.products(id) on delete cascade;

alter table public.stock_movements drop constraint if exists stock_movements_product_id_fkey;
alter table public.stock_movements add constraint stock_movements_product_id_fkey
  foreign key (product_id) references public.products(id) on delete cascade;

-- Deleting an order also removes the stock it added when delivered.
create or replace function public.purchase_orders_delete_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.stock_movements where ref_id = old.id and kind = 'order_delivered';
  return old;
end;
$$;
drop trigger if exists purchase_orders_before_delete on public.purchase_orders;
create trigger purchase_orders_before_delete
  before delete on public.purchase_orders
  for each row execute procedure public.purchase_orders_delete_stock();

-- Master may remove any stock row, not only manual entries.
drop policy if exists "Master removes any stock row" on public.stock_movements;
create policy "Master removes any stock row" on public.stock_movements for delete to authenticated
  using ((select public.is_master()));

-- Only the master deletes products.
drop policy if exists "Admins manage products" on public.products;
create policy "Admins add and edit products" on public.products for insert to authenticated
  with check ((select public.is_admin()));
create policy "Admins update products" on public.products for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Master deletes products" on public.products for delete to authenticated
  using ((select public.is_master()));
