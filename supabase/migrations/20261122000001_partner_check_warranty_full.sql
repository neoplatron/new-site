-- Warranty check, v2: a warranty installed with the partner's own seller code (or a linked
-- partner's, with network.view) returns the full record in `details`. Anyone else's returns only
-- the UID, whether it is active and the valid-till date (details is null).
-- Bulky/internal fields (uploaded documents, Drive and sheet bookkeeping) are never returned.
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
        case when see_all or w.seller_code_used = any(codes)
          then to_jsonb(w) - 'id' - 'seller_id' - 'status' - 'updated_at' - 'installation_photos'
                           - 'invoice_data' - 'vehicle_rc_data' - 'drive_folder_id' - 'drive_folder_url'
                           - 'sheet_logged_at' - 'terms_accepted_at'
        end as details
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
