-- partner_warranties v2: return the full registration record (everything filled in on the warranty
-- form) for warranties made with the partner's seller code. Bulky/internal fields are stripped.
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
    select coalesce(json_agg(
             (to_jsonb(w) - 'seller_id' - 'status' - 'updated_at' - 'installation_photos'
                          - 'invoice_data' - 'vehicle_rc_data' - 'drive_folder_id' - 'drive_folder_url'
                          - 'sheet_logged_at' - 'terms_accepted_at')
             || jsonb_build_object(
                  'valid_till', (w.installation_date + interval '1 year')::date,
                  'active', (w.installation_date + interval '1 year') > now())
             order by w.created_at desc), '[]'::json)
      from public.warranty_registrations w
     where w.seller_code_used = any(codes)
  );
end;
$$;
