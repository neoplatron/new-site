-- Warranty lookup for partner portals (and admins).
-- Search is by exact warranty UID or vehicle number only (no phone/email, so it cannot be used
-- to dig through customers). A warranty installed with the partner's own seller code (or a linked
-- partner's, with network.view) returns basic details; anyone else's returns only whether it is
-- active and the date it is valid till. Warranty period is 1 year from the installation date.
create or replace function public.partner_check_warranty(q text)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  key text := upper(regexp_replace(coalesce(q, ''), '[\s-]', '', 'g'));
  codes text[];
  see_all boolean := public.is_admin();
begin
  if not (see_all or public.partner_can('warranty.view')) then
    return '[]'::json;
  end if;
  if length(key) < 4 then
    return '[]'::json;
  end if;
  if not see_all then
    select array_agg(seller_code) into codes from public.partners
     where id = any(public.partner_scope_ids());
  end if;

  return (
    select coalesce(json_agg(r), '[]'::json) from (
      select
        w.verification_uid,
        (w.installation_date + interval '1 year')::date as valid_till,
        (w.installation_date + interval '1 year') > now() as active,
        (see_all or w.seller_code_used = any(codes)) as own,
        case when see_all or w.seller_code_used = any(codes) then w.customer_name end as customer_name,
        case when see_all or w.seller_code_used = any(codes) then w.product_type end as product_type,
        case when see_all or w.seller_code_used = any(codes) then w.warranty_type end as warranty_type,
        case when see_all or w.seller_code_used = any(codes) then w.vehicle_number end as vehicle_number,
        case when see_all or w.seller_code_used = any(codes) then w.installation_date end as installation_date
      from public.warranty_registrations w
      where w.verification_uid = key
         or upper(regexp_replace(coalesce(w.vehicle_number, ''), '[\s-]', '', 'g')) = key
      order by w.installation_date desc
      limit 5
    ) r
  );
end;
$$;

revoke execute on function public.partner_check_warranty(text) from public, anon;
grant execute on function public.partner_check_warranty(text) to authenticated;
