-- One request for every number on the admin dashboard overview (master/admin only),
-- instead of ~17 separate count queries from the browser.
create or replace function public.admin_overview(month_start timestamptz)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    return null;
  end if;
  return jsonb_build_object(
    'leads_total',       (select count(*) from leads),
    'leads_new',         (select count(*) from leads where status = 'new'),
    'leads_interested',  (select count(*) from leads where status = 'interested'),
    'leads_installed',   (select count(*) from leads where status = 'installed'),
    'prospects',         (select count(*) from prospects),
    'visits_pending',    (select count(*) from field_visits where verification = 'pending'),
    'visits_month',      (select count(*) from field_visits where checked_in_at >= month_start),
    'partners_active',   (select count(*) from partners where status = 'active'),
    'partners_inactive', (select count(*) from partners where status <> 'active'),
    'partners_by_type',  (select coalesce(jsonb_object_agg(type, n), '{}'::jsonb)
                          from (select type, count(*) n from partners where status = 'active' group by type) t),
    'sales_month',       (select count(*) from partner_sales where sold_at >= month_start),
    'orders_open',       (select count(*) from purchase_orders where status in ('submitted','received','processing','dispatched')),
    'orders_total',      (select count(*) from purchase_orders),
    'warranty_total',    (select count(*) from warranty_registrations),
    'warranty_month',    (select count(*) from warranty_registrations where created_at >= month_start),
    'claims_open',       (select count(*) from warranty_claims where coalesce(status, '') not in ('resolved','closed')),
    'timesheet_month',   (select count(*) from timesheet_entries where work_date >= (month_start at time zone 'Asia/Kolkata')::date),
    'team',              (select count(*) from admin_whitelist)
  );
end;
$$;

revoke execute on function public.admin_overview(timestamptz) from public, anon;
grant execute on function public.admin_overview(timestamptz) to authenticated;

-- Indexes so the status counts stay fast as the tables grow.
create index if not exists leads_status_idx on public.leads (status);
create index if not exists field_visits_verification_idx on public.field_visits (verification);
