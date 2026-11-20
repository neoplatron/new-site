-- ==========================================
-- Field sales: executives visit garages / workshops / dealerships to find new dealers.
-- Prospects, GPS + photo visit proof, outcomes, management verification, follow-ups.
-- ==========================================

-- 1. New staff role
alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('master', 'admin', 'telecaller', 'field_executive'));

alter table public.admin_whitelist drop constraint if exists admin_whitelist_role_check;
alter table public.admin_whitelist add constraint admin_whitelist_role_check
  check (role in ('master', 'admin', 'telecaller', 'field_executive'));

alter table public.admin_whitelist add column if not exists territory text;

create or replace function public.is_field_executive()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'field_executive');
$$;

-- Timesheet is open to every staff member, including field executives (has_staff_role() is leads-only).
-- Partners are never in user_roles, so this stays staff-only.
drop policy if exists "Staff add own entries" on public.timesheet_entries;
create policy "Staff add own entries"
  on public.timesheet_entries for insert to authenticated
  with check (
    exists (select 1 from public.user_roles where user_id = auth.uid())
    and user_id = auth.uid()
  );

-- 2. Prospects
create table public.prospects (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_person text,
  mobile text,
  address text,
  city text,
  state text,
  category text not null default 'garage'
    check (category in ('garage', 'workshop', 'dealership', 'accessories_shop', 'other')),
  assigned_to uuid references auth.users(id) on delete set null,
  stage text not null default 'new'
    check (stage in ('new', 'contacted', 'interested', 'follow_up', 'not_interested', 'onboarding', 'converted')),
  notes text,
  next_followup_at date,
  last_visited_at timestamptz,
  converted_partner_id uuid references public.partners(id) on delete set null,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index prospects_assigned_idx on public.prospects (assigned_to);
create index prospects_stage_idx on public.prospects (stage);
create index prospects_followup_idx on public.prospects (next_followup_at);

-- 3. Visits (GPS + photo proof)
create table public.field_visits (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  executive_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  executive_email text default (auth.jwt() ->> 'email'),
  checked_in_at timestamptz not null default now(),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  accuracy_m real,
  photo_path text,
  outcome text not null default 'pending' check (outcome in ('successful', 'rejected', 'pending')),
  summary text,
  remarks text,
  followup_required boolean not null default false,
  next_followup_at date,
  verification text not null default 'pending' check (verification in ('pending', 'approved', 'rejected')),
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  verify_note text,
  created_at timestamptz not null default now()
);
create index field_visits_exec_idx on public.field_visits (executive_id, checked_in_at desc);
create index field_visits_prospect_idx on public.field_visits (prospect_id, checked_in_at desc);
create index field_visits_verification_idx on public.field_visits (verification);

-- 4. Guards: what field executives may not set or change
create or replace function public.prospects_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = now();
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.assigned_to = auth.uid();
      new.created_by = auth.uid();
      new.converted_partner_id = null;
      if new.stage = 'converted' then new.stage = 'new'; end if;
    else
      new.assigned_to = old.assigned_to;
      new.created_by = old.created_by;
      new.converted_partner_id = old.converted_partner_id;
      if new.stage = 'converted' and old.stage <> 'converted' then
        raise exception 'Only an admin can mark a prospect as converted';
      end if;
    end if;
  end if;
  return new;
end;
$$;
create trigger prospects_before_write
  before insert or update on public.prospects
  for each row execute procedure public.prospects_guard();

create or replace function public.field_visits_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    -- The time comes from the server, never from the phone.
    new.checked_in_at = now();
    if not public.is_admin() then
      new.executive_id = auth.uid();
      new.verification = 'pending';
      new.verified_by = null; new.verified_at = null; new.verify_note = null;
    end if;
  else
    if not public.is_admin() then
      -- Executives can finish their own visit notes, nothing about proof or verification.
      new.executive_id = old.executive_id;
      new.prospect_id = old.prospect_id;
      new.checked_in_at = old.checked_in_at;
      new.lat = old.lat; new.lng = old.lng; new.accuracy_m = old.accuracy_m;
      new.verification = old.verification;
      new.verified_by = old.verified_by; new.verified_at = old.verified_at; new.verify_note = old.verify_note;
      if old.verification <> 'pending' then
        raise exception 'This visit has been reviewed and can no longer be edited';
      end if;
    elsif new.verification is distinct from old.verification then
      new.verified_by = auth.uid();
      new.verified_at = now();
    end if;
  end if;
  return new;
end;
$$;
create trigger field_visits_before_write
  before insert or update on public.field_visits
  for each row execute procedure public.field_visits_guard();

-- A saved visit updates its prospect: last visit and next follow-up.
create or replace function public.field_visits_sync_prospect()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.prospects
     set last_visited_at = greatest(coalesce(last_visited_at, new.checked_in_at), new.checked_in_at),
         next_followup_at = case when new.followup_required then new.next_followup_at else null end,
         updated_at = now()
   where id = new.prospect_id;
  return new;
end;
$$;
create trigger field_visits_after_write
  after insert or update of followup_required, next_followup_at on public.field_visits
  for each row execute procedure public.field_visits_sync_prospect();

-- 5. Row level security
alter table public.prospects enable row level security;
alter table public.field_visits enable row level security;

create policy "Read prospects" on public.prospects for select to authenticated
  using ((select public.is_admin()) or assigned_to = auth.uid() or created_by = auth.uid());
create policy "Add prospects" on public.prospects for insert to authenticated
  with check ((select public.is_admin()) or (select public.is_field_executive()));
create policy "Edit prospects" on public.prospects for update to authenticated
  using ((select public.is_admin()) or assigned_to = auth.uid() or created_by = auth.uid())
  with check ((select public.is_admin()) or assigned_to = auth.uid() or created_by = auth.uid());
create policy "Admins delete prospects" on public.prospects for delete to authenticated
  using ((select public.is_admin()));

create policy "Read visits" on public.field_visits for select to authenticated
  using ((select public.is_admin()) or executive_id = auth.uid());
create policy "Log visits" on public.field_visits for insert to authenticated
  with check (
    (select public.is_admin())
    or (
      (select public.is_field_executive())
      and executive_id = auth.uid()
      -- the prospect must be one the executive can see (checked under the prospects policy)
      and exists (select 1 from public.prospects p where p.id = prospect_id)
    )
  );
create policy "Edit visits" on public.field_visits for update to authenticated
  using ((select public.is_admin()) or executive_id = auth.uid())
  with check ((select public.is_admin()) or executive_id = auth.uid());
create policy "Admins delete visits" on public.field_visits for delete to authenticated
  using ((select public.is_admin()));

-- 6. Photo storage: private bucket, one folder per executive ({user id}/{visit id}.jpg)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('visit-photos', 'visit-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "Executives upload own visit photos" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'visit-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and ((select public.is_field_executive()) or (select public.is_admin()))
  );
create policy "Read own visit photos or all for admins" on storage.objects for select to authenticated
  using (
    bucket_id = 'visit-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or (select public.is_admin()))
  );

-- 7. Admins pick executives by user id when assigning prospects (user_roles has no email).
create or replace function public.list_field_executives()
returns table (user_id uuid, email text, name text, territory text)
language sql stable security definer set search_path = public, auth as $$
  select ur.user_id, u.email::text, w.name, w.territory
    from public.user_roles ur
    join auth.users u on u.id = ur.user_id
    left join public.admin_whitelist w on lower(w.email) = lower(u.email)
   where ur.role = 'field_executive' and public.is_admin();
$$;
revoke execute on function public.list_field_executives() from public, anon;
grant execute on function public.list_field_executives() to authenticated;
